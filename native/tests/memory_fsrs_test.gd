extends RefCounted
# One memory (FSRS-4.5): grades, guess correction, same-day rights, wounds, lock-in,
# chapter readiness and the version 4 save migration. Every clock here is fake.
const HOUR=3600
const DAY=86400
var t
var pf
var m
var base=0

func close(a: float,b: float,eps: float=.0001)->bool:
	return absf(a-b)<eps

func setup():
	pf=load("res://src/profile.gd").new(t.g.content,true)
	m=pf.memory
	m.bias=0
	base=m.day_start(20000)
	m.now_override=base+8*HOUR
	pf.d=pf.fresh()

func at(day:int,hour:float)->int:
	return base+day*DAY+int(hour*HOUR)

# Show the line, wait past the "just seen" window, then answer.
func seen(key:String,when:int):
	m.expose_id(pf.d,m.card_id(key),"chapter",when)

func answer(key:String,ok:bool,when:int,assisted:bool=false,options:int=0)->Dictionary:
	m.now_override=when
	return pf.remember(key,ok,assisted,"chapter",m.begin(pf.d),options)

func run(test):
	t=test
	setup()
	var W=m.W
	print("TEST: one memory, FSRS-4.5 grades and guess correction")
	t.check(W.size()==17 and close(W[0],.4872) and close(W[16],2.8755) and close(m.FA,19.0/81.0) and close(m.DE,-.5),"FSRS-4.5 constants exact")
	t.check(pf.d.version==5 and pf.fresh().version==5,"save version 5")
	seen("t_good",at(0,7));answer("t_good",true,at(0,8))
	var r=m.row(pf.d,"t_good")
	t.check(close(r.s,W[2]) and close(r.d,clampf(W[4],1,10)) and r.cold==1 and r.stage==1,"first unaided right is Good")
	seen("t_hard",at(0,7));answer("t_hard",true,at(0,8),true)
	r=m.row(pf.d,"t_hard")
	t.check(close(r.s,W[1]) and r.cold==0 and r.assisted==1 and r.stage==0,"right with help is Hard")
	answer("t_fresh",true,at(0,8))
	r=m.row(pf.d,"t_fresh")
	t.check(close(r.s,W[1]) and r.cold==0,"right on first sight is Hard (recent), not Good")
	seen("t_miss",at(0,7));answer("t_miss",false,at(0,8))
	r=m.row(pf.d,"t_miss")
	t.check(close(r.s,W[0]) and close(r.d,clampf(W[4]+2*W[5],1,10)) and r.lapses==1,"miss is Again")
	seen("t_guess",at(0,7));answer("t_guess",true,at(0,8),false,4)
	var q=.5/(.5+.5/4.0)
	t.check(close(m.row(pf.d,"t_guess").s,q*W[2]+(1-q)*W[0]),"four-choice right is blended with Again by q")
	# Later review: q=R/(R+(1-R)/k) with R from the calendar-day formula.
	var plain=pf.d.memory.concepts["t_good"].duplicate(true);pf.d.memory.concepts["t_good_k"]=plain.duplicate(true)
	var R=pow(1.0+m.FA*3.0/W[2],m.DE)
	t.check(close(m.retrievability(pf.d,"t_good",at(3,9)),R),"retrievability R=(1+FA*t/S)^DE in local days")
	answer("t_good",true,at(3,9))
	answer("t_good_k",true,at(3,9),false,3)
	var good=m.step(W[2],m.d0(3),3,R);var bad=m.step(W[2],m.d0(3),1,R);var qk=R/(R+(1-R)/3.0)
	t.check(close(m.row(pf.d,"t_good").s,good[0]) and m.row(pf.d,"t_good").s>W[2],"later Good grows stability")
	t.check(close(m.row(pf.d,"t_good_k").s,qk*good[0]+(1-qk)*bad[0]),"later guess-corrected right")
	t.check(close(m.interval(W[2],.9),W[2],.001),"interval at R=.9 equals S")

	print("TEST: massed same-day rights never advance")
	setup()
	seen("t_mass",at(0,7));answer("t_mass",true,at(0,8))
	var s0=m.row(pf.d,"t_mass").s;var st0=m.row(pf.d,"t_mass").stage;var days0=m.row(pf.d,"t_mass").days.size()
	for h in [9,11,14,20,23.5]:answer("t_mass",true,at(0,h))
	r=m.row(pf.d,"t_mass")
	t.check(close(r.s,s0) and r.stage==st0 and r.days.size()==days0 and not r.locked and r.good_days==1,"same-day rights leave S, stage and lock-in alone")
	answer("t_mass",true,at(1,9))
	t.check(m.row(pf.d,"t_mass").good_days==2 and m.row(pf.d,"t_mass").stage>=2,"next local day counts")
	answer("t_mass",false,at(1,10));var s_after=m.row(pf.d,"t_mass").s
	answer("t_mass",false,at(1,11))
	t.check(close(m.row(pf.d,"t_mass").s,s_after),"at most one lapse a day lowers stability")

	print("TEST: a miss never costs learning, ribbons or pesos")
	setup()
	pf.d.cash=321;pf.d.xp=444;pf.d.chase.ribbons={"0":1,"3":1}
	seen("t_lock",at(0,7));answer("t_lock",true,at(0,8))
	pf.d.memory.concepts["t_lock"].s=.8
	answer("t_lock",true,at(1,9))
	r=m.row(pf.d,"t_lock")
	var locked_stage=int(r.stage);var lock_days=r.days.duplicate()
	t.check(r.locked and locked_stage>=3,"locked fixture")
	for i in range(6):answer("t_lock",false,at(1,10+i))
	r=m.row(pf.d,"t_lock")
	t.check(r.locked and int(r.stage)==locked_stage and r.days==lock_days,"misses never unlock or lower the stage")
	t.check(pf.d.cash==321 and pf.d.xp==444 and pf.d.chase.ribbons=={"0":1,"3":1},"misses keep pesos, XP and ribbons")
	t.check(r.lapses==6 and not r.wound.is_empty(),"misses are still recorded")
	var tk=m.begin(pf.d);m.now_override=at(2,9)
	pf.remember("t_dupe",false,false,"chapter",tk,3);pf.remember("t_dupe",true,false,"chapter",tk,3)
	t.check(m.row(pf.d,"t_dupe").attempts==1 and pf.d.learn.t_dupe.seen==1 and pf.d.learn.t_dupe.correct==0,"one ticket grades once")

	print("TEST: wounds heal today, +1, +2, only by due unaided rights")
	setup()
	seen("t_w",at(0,9));answer("t_w",false,at(0,9.5),false,3)
	r=m.row(pf.d,"t_w")
	t.check(r.wound.box==0 and r.wound.due>=at(0,9.5) and r.wound.due<at(1,0),"miss opens a wound due today")
	t.check(not m.due(pf.d,"t_w",at(0,9.5)+30) and m.wounds_due(pf.d,at(0,9.5)+30).is_empty(),"not due while just seen")
	answer("t_w",true,at(0,9.5)+60,false,3)
	t.check(m.row(pf.d,"t_w").wound.box==0,"immediate retry does not heal")
	t.check(m.wounds_due(pf.d,at(0,10))==["t_w"],"Clinic lists the due wound")
	answer("t_w",true,at(0,10),true,3)
	t.check(m.row(pf.d,"t_w").wound.box==0,"helped right does not heal")
	answer("t_w",true,at(0,10.5),false,3)
	r=m.row(pf.d,"t_w")
	t.check(r.wound.box==1 and r.wound.due==m.day_start(m.local_day(at(1,0))),"first due right moves it to tomorrow")
	answer("t_w",true,at(0,18),false,3)
	t.check(m.row(pf.d,"t_w").wound.box==1 and not m.due(pf.d,"t_w",at(0,23)),"off-schedule right does not advance")
	answer("t_w",false,at(1,8),false,3)
	r=m.row(pf.d,"t_w")
	t.check(r.wound.box==1 and r.wound.miss==2,"a new miss keeps the earned box")
	answer("t_w",true,at(1,9),false,3)
	r=m.row(pf.d,"t_w")
	t.check(r.wound.box==2 and r.wound.due==m.day_start(m.local_day(at(3,0))),"second due right waits two days")
	answer("t_w",true,at(2,9),false,3)
	t.check(m.row(pf.d,"t_w").wound.box==2,"+1 day is too early for the third step")
	var res=answer("t_w",true,at(3,9),false,3)
	t.check(res.healed and m.row(pf.d,"t_w").wound.is_empty() and m.healed_today(pf.d,at(3,12))==1 and m.healed_today(pf.d,at(4,12))==0,"third due right heals")
	pf.remember("t_note",false,false,"chapter",m.begin(pf.d),3,{"line":"¿Quiubo?","picked":"Adiós","intended":"Bien, ¿y tú?","why":"Answer the greeting."})
	t.check(m.journal(pf.d).size()==1 and m.journal(pf.d)[0].picked=="Adiós","miss notebook keeps the picked and intended line")

	print("TEST: Asegurada lock-in boundary at 20 hours")
	setup()
	seen("t_b",at(0,7));answer("t_b",true,at(0,8))
	pf.d.memory.concepts["t_b"].s=.8
	var copy=pf.d.duplicate(true)
	t.check(m.retrievability(pf.d,"t_b",at(1,3.9))<m.LOCK_R,"fixture recall is from memory")
	answer("t_b",true,at(0,8)+20*HOUR-1)
	t.check(not m.locked(pf.d,"t_b") and m.row(pf.d,"t_b").days.size()==2,"19h59m59s is not enough")
	pf.d=copy
	answer("t_b",true,at(0,8)+20*HOUR)
	t.check(m.locked(pf.d,"t_b"),"20h on another local day locks it in")
	setup()
	seen("t_b2",at(0,7));answer("t_b2",true,at(0,8))
	answer("t_b2",true,at(0,8)+21*HOUR)
	t.check(not m.locked(pf.d,"t_b2"),"pre-answer R of .95 or more cannot lock")
	setup()
	seen("t_p",at(0,7));answer("t_p",true,at(0,8));pf.d.memory.concepts["t_p"].s=.8
	answer("t_p",true,at(0,8)+19*HOUR)
	t.check(m.row(pf.d,"t_p").days.size()==2,"two candidate days")
	answer("t_p",false,at(0,8)+19*HOUR+600);answer("t_p",false,at(0,8)+19*HOUR+900)
	t.check(m.row(pf.d,"t_p").days.size()==1 and m.row(pf.d,"t_p").s>0 and m.row(pf.d,"t_p").cold==2,"a miss removes only the newest candidate day")

	print("TEST: due, chapter readiness")
	setup()
	t.check(m.due(pf.d,"t_new") and close(m.retrievability(pf.d,"t_new"),0.0),"unseen is due")
	seen("t_d",at(0,7));answer("t_d",true,at(0,8))
	var first_due=-1
	for k in range(1,30):
		if m.due(pf.d,"t_d",at(k,8)):first_due=k;break
	t.check(first_due==7 and m.retrievability(pf.d,"t_d",at(7,8))<.85 and m.retrievability(pf.d,"t_d",at(6,8))>=.85,"Good card comes due when R drops under .85")
	var keys=["t_ra","t_rb","t_rc"]
	t.check(close(m.chapter_ready(pf.d,keys),.25),"unseen items count .25")
	seen("t_ra",at(0,7));answer("t_ra",true,at(0,8));answer("t_rb",false,at(0,8))
	t.check(close(m.chapter_ready(pf.d,keys),(1.0+.25+.25)/3.0),"mean of last three outcomes; a first miss stays at the unseen .25")
	for k in range(1,4):answer("t_ra",k!=1,at(k,8))
	t.check(close(m.row(pf.d,"t_ra").hist.size(),3) and m.row(pf.d,"t_ra").hist==[0,1,1],"only the last three are kept")
	t.check(close(m.chapter_ready(pf.d,["t_ra"]),1.0),"a miss never lowers chapter readiness")
	for k in range(4,7):answer("t_rb",true,at(k,8))
	var rb=m.chapter_ready(pf.d,["t_rb"])
	answer("t_rb",false,at(7,8))
	t.check(close(rb,1.0) and m.row(pf.d,"t_rb").hist==[1,1,0] and close(m.chapter_ready(pf.d,["t_rb"]),1.0),"readiness rises with rights and holds through a miss")
	var back=m.blank();back.first=at(5,8);back.answered=at(5,8);back.attempts=1;back.reps=1;back.s=1.0;back.last=at(5,8)
	t.check(not m.recent(back,at(5,8)-3600),"a clock set back does not make a card look recent")

	print("TEST: version 4 save migrates without loss")
	setup()
	var v4={"version":4,"cash":321,"xp":444,"day":9,"chapter":3,
		"learn":{"porch_card":{"seen":4,"correct":3,"cold":2,"stage":2,"due_day":3,"lapses":1,"h":10},"order_unsweet":{"seen":2,"correct":2,"cold":2,"stage":1}},
		"memory":{"clock":40,"serial":44,"tickets":{"44":{"key":"order_unsweet","context":"cafe"}},
			"concepts":{"without":{"stage":3,"attempts":6,"cold":4,"assisted":1,"lapses":1,"exposures":9,"due_clock":50,"due_at":0,"due_day":10,"last_clock":40,"last_day":8,"last_variant":"order_unsweet","last_context":"cafe","contexts":["cafe","dialogue"],"variants":["order_unsweet","ambient_d001"]},
				"sea_old":{"stage":5,"attempts":9,"cold":8,"assisted":0,"lapses":1,"exposures":9,"contexts":["cafe","review"],"variants":["a","b"]}}},
		"chase":{"plays":4,"ribbons":{"0":1,"2":1},"runs":{"0":{"wins":2,"clean":1,"stamp":5,"step":2}},"wounds":{"f1:0":{"miss":2,"days":1,"last":5,"at":3}}}}
	var out=pf.normalise(v4)
	var mem=pf.d.duplicate(true);pf.d=out
	var w=m.row(out,"without")
	t.check(out.version==5 and out.cash==321 and out.xp==444 and out.day==9 and out.chapter==3,"v4 progress kept")
	t.check(w.stage==3 and w.attempts==6 and w.cold==4 and w.lapses==1 and w.contexts==["cafe","dialogue"] and w.variants.size()==2,"v4 card counts and stage kept")
	t.check(w.reps>0 and w.s>=m.STAGE_S[3] and w.d>=1 and not m.due(out,"without") and w.wound.is_empty(),"v4 card seeded, not owed")
	t.check(m.row(out,"sea_old").locked and m.row(out,"sea_old").stage==5,"old consolidated line stays earned")
	var porch=m.row(out,"porch_card")
	t.check(porch.attempts==4 and porch.cold==2 and porch.stage==2 and close(porch.s,.152*10),"review deck phrase migrates, S=.152*h")
	t.check(out.chase.ribbons=={"0":1,"2":1} and out.chase.runs["0"].step==2 and out.chase.wounds.has("f1:0"),"chase ribbons, steps and wounds kept")
	var cw=m.row(out,"chase:f1:0")
	t.check(cw.wound.get("box",-1)==1 and cw.wound.miss==2,"chase wound keeps its earned healing day")
	t.check(out.memory.tickets.has("44") and out.memory.serial==44,"v4 tickets kept")
	var again=pf.normalise(out)
	t.check(again.memory.concepts.keys().size()==out.memory.concepts.keys().size() and m.row(again,"porch_card").attempts==4 and m.row(again,"without").s==w.s,"v5 reload is stable and does not re-seed")
	pf.d=mem
	m.now_override=-1
