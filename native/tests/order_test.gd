extends RefCounted

func run(t):
	var g=t.g
	var c=g.chase
	var old=g.profile.d
	var mode=g.mode
	g.mode="chase"
	c.spot=0
	for side in [0,1]:
		g.profile.d=g.profile.fresh()
		c.begin()
		var pair=c.beats.filter(func(b):return b.kind=="order")
		t.check(pair.size()==2 and pair[0].practice and pair[1].transfer and pair[0].case!=pair[1].case,"a different road follows the example")
		c.beats=[{"kind":"order","case":side,"practice":true}]
		c.next_beat()
		c.gap=80;c.charge=2
		for i in range(600):c.tick(1.0/60)
		t.pad(JOY_BUTTON_X)
		t.check(c.choosing() and c.gap==80 and c.charge==2 and c.dash==0,"no timeout, dash loss or idle gain while planning")
		c.lane=(c.beat.right+1)%3
		t.pad(JOY_BUTTON_RIGHT_SHOULDER)
		c.tick(1.2)
		t.check(c.beat.done and not c.beat.good and c.note_en.contains("lane"),"incorrect order explains the obstacle")
		c.tick(4.0)
		t.check(c.choosing() and c.beat.case==side,"safe retry of the same road")
		c.lane=c.beat.right
		t.pad(JOY_BUTTON_RIGHT_SHOULDER)
		t.check(c.beat.good and c.emily_lane==side*2 and c.gap==80 and c.charge==2,"safe turn pays no bonus")
		for trial in ["first","hint","retry","miss","translation"]:
			c.begin()
			g.profile.d.english=trial=="translation"
			c.beats=[{"kind":"order","case":1-side,"transfer":true,"again":int(trial=="retry")}]
			c.next_beat()
			if trial=="hint":t.pad(JOY_BUTTON_Y)
			c.lane=(c.beat.right+int(trial=="miss"))%3
			c.pass_order()
			t.check(c.charge==int(trial=="first") and c.assisted_or_missed==(trial!="first"),"transfer credit for "+trial)
			if trial=="miss":t.check(c.beats.back().case==1-side and c.beats.back().transfer,"retry keeps the changed situation")
		g.profile.d.english=false
		c.begin()
		c.beat={"kind":"shout","id":0,"stage":2,"say":c.shouts[0].es,"hit":2.0,"t":0.1,"reveal":.5,"heard":false}
		c.data().heard["0"]=2
		c.log_shout(false)
		t.check(c.times(0)==2 and c.caption()==1,"misses preserve captions and cannot accelerate fading")
		t.pad(JOY_BUTTON_Y)
		c.beat.heard=true
		c.log_shout(true)
		t.check(c.times(0)==2 and c.caption()==2 and c.assisted_or_missed,"meaning button restores English without recall credit")
	c.phase="pick"
	g.mode=mode
	g.profile.d=old
