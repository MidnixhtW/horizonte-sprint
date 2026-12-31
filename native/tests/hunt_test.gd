extends RefCounted

func run(t):
	var g=t.g;var h=g.hunt;var d=g.duel;var w=d.gale
	var old=g.profile.d;var pos=g.pos
	t.check(g.profile.normalise({"hunts":[true,1,1.0,1.5,{},7,-1,6]}).hunts==[1,6],"hunt recovery")
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21);g.room_id="";g.job={}
	g.mode="title";g.selected=0;t.pad(JOY_BUTTON_A)
	t.check(g.mode=="world","title A goes straight to the barrio")
	t.pad(JOY_BUTTON_B);t.check(g.mode=="world","B in the open barrio opens no menu")
	t.check(h.spots.is_empty(),"story takes priority over optional hunt")
	t.pad(JOY_BUTTON_RIGHT_STICK)
	if not t.check(h.spots.size()==2 and h.level==0,"start optional hunt"):return
	t.pad(JOY_BUTTON_RIGHT_STICK)
	t.check(h.spots.is_empty(),"hide trail")
	for level in range(7):
		g.pos=Vector2(17,21)
		t.pad(JOY_BUTTON_RIGHT_STICK)
		if not t.check(h.spots.size()==2 and h.level==level,"hunt skill "+str(level)):return
		t.pad(JOY_BUTTON_LEFT_STICK)
		t.check(h.level==(level+1)%7,"switch field lesson")
		for j in range(6):t.pad(JOY_BUTTON_LEFT_STICK)
		t.pad(JOY_BUTTON_LEFT_SHOULDER)
		t.check(h.translated and h.item(h.pair[h.target])[3] in h.meaning and g.last_voice==h.clue and not " de el " in h.clue and not " a el " in h.clue,"replay contracted clue")
		await g.get_tree().process_frame
		for i in [1-h.target,h.target]:
			var tile=h.spots[i]
			for cell in g.pathfind(Vector2i(g.pos.round()),tile,""):
				g.move_grid(Vector2(cell)-g.pos)
			if g.pos.distance_to(Vector2(tile))<=1.01:g.move_grid(Vector2(tile)-g.pos)
			if not t.check(h.near()==i,"walk to world clue"):return
			t.pad(JOY_BUTTON_RIGHT_STICK)
			if h.wrong and not h.spots.is_empty():t.check(g.mode=="world","decoy teaches")
		if not t.check(g.mode=="duel" and d.state=="gale","ambush"):return
		t.pad(JOY_BUTTON_START);var p=d.hero;d.tick(1,Vector2.UP)
		t.check(p==d.hero and d.pause,"hunt pause");t.pad(JOY_BUTTON_B)
		for i in range(2):
			d.tick(30,Vector2.ZERO)
			t.check(d.state=="gale" and w.count==i and not " de el " in w.hint and not " a el " in w.hint,"untimed transfer")
			d.hero=w.SPOTS[(w.destination+1)%4]
			t.pad(JOY_BUTTON_A)
			t.check(w.guided and g.combat.hp==24 and w.count==i,"retry same clue")
			t.pad(JOY_BUTTON_LEFT_SHOULDER)
			t.check(h.translated and h.item(w.order[w.destination])[3] in h.meaning and g.last_voice==w.hint,"replay exact shelter")
			await g.get_tree().process_frame
			d.hero=w.SPOTS[w.destination];t.pad(JOY_BUTTON_A)
		t.check(d.state=="recover" and h.solved,"earned counter")
		for frame in range(3000):
			if d.state in ["won","lost"]:break
			var v=d.boss-d.hero
			if d.state=="warn" and d.timer<.09 and d.recharge<=0:t.pad(JOY_BUTTON_B)
			if d.state=="recover" and d.swing<=0 and d.dash<=0 and v.length()<145:t.pad(JOY_BUTTON_X if level%2==0 else JOY_BUTTON_Y)
			d.tick(1.0/60,v.normalized() if v.length()>65 else Vector2.ZERO)
		if not t.check(d.state=="won" and d.strikes>0 and g.profile.d.air.boost,"earned win "+str(level)):return
		g.profile.d.air.boost=false
		t.pad(JOY_BUTTON_X);d.finish();h.win()
		t.check(h.reveal and g.last_voice==h.model and not g.profile.d.air.boost and g.profile.d.written==0,"no repeated reward or output credit")
		t.pad(JOY_BUTTON_Y)
		t.check(h.level==(level+1)%7 and h.spots.size()==2,"chain another hunt")
		t.pad(JOY_BUTTON_RIGHT_STICK)
		g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
		t.check(g.mode=="world" and g.profile.d.hunts.size()==level+1 and g.profile.d.chapter==0,"hunt save")
		g.start_battle(true);d.begin(false);g.combat.enemy=10;g.combat.story=true
		w.order=[0,1,2,3];w.count=1;w.blow()
		t.check(w.teaching!="" and not " de el " in w.hint and not " a el " in w.hint and h.item(w.order[w.destination])[3]!="" and g.last_voice==w.hint,"campaign reuse")
		d.exit()
	g.profile.d=old;g.pos=pos;g.close_overlay()
