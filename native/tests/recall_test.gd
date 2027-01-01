extends RefCounted
const Recall=preload("res://src/recall.gd")
const DAY=86400

func run(t):
	var ledger={}
	var offered={}
	var now=20000*DAY+1000
	t.check(Recall.offer(ledger,"say_test",now,offered,20000),"first recall offered")
	Recall.rate(ledger,"say_test",2,now,20000,0)
	t.check(int(ledger.say_test.due)==now+DAY and int(ledger.say_test.wins)==1,"first ready interval")
	t.check(not Recall.offer(ledger,"say_test",now+100,offered,20000),"no immediate repeat")
	Recall.rate(ledger,"say_test",2,now+100,20000,0)
	t.check(int(ledger.say_test.due)==now+DAY,"same day cannot extend interval")
	Recall.rate(ledger,"say_test",2,now+DAY,20001,0)
	t.check(int(ledger.say_test.due)==now+4*DAY and int(ledger.say_test.wins)==2,"delayed recall grows interval")
	Recall.rate(ledger,"say_test",0,now+2*DAY,20002,0)
	t.check(Recall.is_due(ledger,"say_test",now+2*DAY+600) and int(ledger.say_test.wins)==0,"needed model returns soon")
	t.check(Recall.offer(ledger,"say_test",now+2*DAY+600,offered,20002),"short retry offered")
	Recall.rate(ledger,"say_test",2,now+2*DAY+601,20002,0)
	t.check(int(ledger.say_test.wins)==0,"same day retry cannot advance streak")
	var saved=Recall.restore({"say_test":ledger.say_test,"unknown":ledger.say_test},{"say_test":true})
	t.check(saved.size()==1 and saved.has("say_test"),"restore accepts only authored items")
	var pf=t.g.profile
	var restored=pf.normalise(pf.d)
	t.check(restored.has("recall") and restored.recall is Dictionary,"profile restores recall ledger")
	var g=t.g
	var saved_d=pf.d.duplicate(true)
	var saved_mode=g.mode
	var saved_review=g.review
	var saved_offered=g.recall_offered.duplicate()
	var saved_delay=g.input_delay
	var saved_selected=g.selected
	var saved_voice=g.last_voice
	var saved_test=g.test_mode
	g.test_mode=false;g.mode="review";g.review={"help":false,"listen_only":false}
	g.recall_offered={};g.recall_ui={}
	t.check(g.begin_recall("read_l000","read","Hello","","Buenas.",""),"recall UI opens")
	g.recall_input("hz_a")
	t.check(g.recall_ui.phase==1,"model revealed before rating")
	g.recall_input("recall_rate_2")
	t.check(g.recall_ui.is_empty() and g.review.help and pf.d.recall.has("read_l000"),"rating saved and following pick marked assisted")
	g.test_mode=saved_test;pf.d=saved_d;g.mode=saved_mode;g.review=saved_review
	g.recall_offered=saved_offered;g.recall_ui={};g.input_delay=saved_delay;g.selected=saved_selected;g.last_voice=saved_voice
	for c in t.g.living.cards:
		var opts=t.g.living.options(c)
		if not t.check(opts.size()==3 and opts.count(c.line)==1,"three choices for "+str(c.id)):break
