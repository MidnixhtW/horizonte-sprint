extends RefCounted
func run(t):
	var g=t.g
	var old=g.profile.d.duplicate(true)
	var duo=g.orders_duo
	for kind in ["cafe","market"]:
		for error in [false,true]:
			g.profile.d=g.profile.fresh()
			g.profile.d.chapter=9
			var initial=g.profile.d.cash
			if kind=="cafe":g.start_cafe(false)
			else:g.start_market(false)
			var first=g.current_order()
			var original_ticket=g.job.ticket
			t.check(g.job.help,"new player gets contextual English")
			for item in first.items:t.obj("pick:"+item)
			t.trigger(JOY_AXIS_TRIGGER_RIGHT)
			if not t.check(duo.paired(),"RT starts a pair"):return
			var second=g.current_order()
			t.check(not duo.matches(first.items,second),"visibly distinct orders")
			t.check(g.job.other.ticket==original_ticket and g.job.ticket!=original_ticket,"independent attempts")
			t.check(g.job.tray.is_empty() and duo.matches(g.job.other.tray,first),"tray retained")
			t.pad(JOY_BUTTON_B)
			t.check(not g.job.is_empty() and g.leave_ask>0,"warn before abandoning both")
			t.trigger(JOY_AXIS_TRIGGER_RIGHT)
			t.trigger(JOY_AXIS_TRIGGER_RIGHT)
			t.check(g.leave_ask==0 and g.current_order()==second and g.last_voice==second.line,"sticky order, current voice")
			await g.get_tree().process_frame
			if error:
				t.obj("deliver")
				var clock=g.profile.d.memory.clock
				t.obj("deliver")
				t.check(g.job.wrong and g.profile.d.memory.clock==clock,"retry cannot advance recall")
				t.check(g.profile.d.cash==initial and not g.profile.d.learn.has("order_"+first.id),"no partial payout or credit")
			else:
				g.job.help=false
				g.job.assisted=false
				g.job.revealed=false
				var id=g.profile.memory.concept("order_"+second.id)
				g.profile.d.memory.concepts[id]=g.profile.memory.blank()
				g.profile.d.memory.concepts[id].stage=2
				t.check(duo.listen_allowed(true) and not duo.listen_allowed(false),"faded text needs playable recording")
				duo.listening=true
				t.pad(JOY_BUTTON_X)
				t.check(not duo.listening and g.job.assisted and g.job.revealed,"transcript assistance")
			g.checkpoint()
			var pf=load("res://src/profile.gd").new(g.content,true)
			pf.tests=false
			pf.save_path="user://pair_%d.json"%Time.get_ticks_usec()
			pf.d=g.profile.d.duplicate(true)
			t.check(pf.save(),"pair saved")
			pf.d=pf.fresh();pf.load_profile()
			var restored=pf.d.activity
			t.check(restored.has("other") and restored.other.ticket==original_ticket and restored.other.tray==first.items,"both trays and tickets restored")
			t.check(restored.wrong==error and (error or restored.assisted),"tip and help state persist")
			var bad=pf.d.duplicate(true)
			bad.activity.other.ticket=bad.activity.ticket
			t.check(not pf.normalise(bad).activity.has("other"),"duplicate ticket rejected")
			for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
				if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
			g.profile.d=pf.d
			g.job=restored.duplicate(true)
			for item in second.items:t.obj("pick:"+item)
			t.obj("deliver")
			var pay=(20 if kind=="cafe" else 26)+(0 if error else 8)
			t.check(g.job.is_empty() and g.profile.d.cash==initial+pay,"pair exact payout "+kind)
			g.deliver()
			if kind=="cafe":g.start_cafe(false)
			else:g.start_market(false)
			t.check(g.job.is_empty() and g.profile.d.cash==initial+pay,"daily cap and double payout protection")
	g.profile.d=g.profile.fresh()
	g.profile.d.chapter=2
	g.profile.d.immersion=false
	g.start_cafe(false)
	t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	var invalid=g.profile.d.duplicate(true)
	invalid.activity.orders=[0,7]
	t.check(not g.profile.normalise(invalid).activity.has("other"),"identical menu contents rejected")
	var keys=["order_"+g.current_order().id,"order_"+duo.other_order().id]
	t.obj("deliver")
	t.check(g.job.wrong and g.job.other.wrong,"both incorrect trays count as missed")
	for i in range(2):
		for item in g.current_order().items:t.obj("pick:"+item)
		t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	t.obj("deliver")
	for key in keys:t.check(g.profile.d.learn[key].cold==0,"no independent credit on retry "+key)
	g.profile.d=g.profile.fresh()
	g.profile.d.chapter=1
	g.start_cafe(true)
	t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	g.setting(0)
	t.check(g.job.assisted and g.job.other.assisted,"English applied to both")
	for i in range(2):
		for item in g.current_order().items:t.obj("pick:"+item)
		t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	t.obj("deliver")
	t.check(g.job.index==2 and g.job.cash==28 and not duo.available() and not duo.paired(),"third story order remains")
	t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	t.check(g.mode=="world" and not duo.paired(),"RT cannot duplicate last order")
	for item in g.current_order().items:t.obj("pick:"+item)
	t.obj("deliver")
	t.check(g.profile.d.chapter==2 and g.profile.d.cash==93,"story progresses once")
	g.profile.d=old
	g.close_overlay()
