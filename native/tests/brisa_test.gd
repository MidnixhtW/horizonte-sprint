extends RefCounted
func run(t):
	var g=t.g;var b=g.brisa
	var prior=g.profile.d;var start=g.pos;var crowd=g.npcs.duplicate(true)
	g.close_overlay();g.profile.d=g.profile.fresh()
	var c=g.coast
	c.open(true)
	t.check(g.last_voice==c.scene.line and c.accept("Muy bien, ¿y tú?") and c.accept("Bien, gracias. ¿Cómo estás?") and not c.accept("No estoy bien. ¿Y tú?"),"hear caller first, alternate greeting, reversed meaning")
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_RIGHT_SHOULDER)
	t.check(c.phase=="oral" and g.last_voice==c.scene.line,"say it without a word tray")
	t.pad(JOY_BUTTON_A)
	t.check(c.phase=="reply" and g.profile.d.air.calls.is_empty() and not g.profile.d.air.boost,"oral practice never certifies writing or earns dash")
	t.pad(JOY_BUTTON_X)
	t.check(c.index==1 and g.profile.d.air.calls.is_empty(),"oral next advances without credit")
	t.pad(JOY_BUTTON_B)
	g.profile.d.air.calls["0"]={"first":"written","day":1,"later":""};g.profile.d.day=2
	c.open();c.select_call(0);t.pad(JOY_BUTTON_A)
	t.check(c.revisit and "usted" in g.last_voice and g.content.voices.has(g.last_voice),"caller and response use same register")
	t.check(c.accept("Buenas tardes, muy bien, gracias. ¿Y usted?") and not c.accept("Muy bien, gracias. ¿Y tú?"),"respectful transfer")
	t.pad(JOY_BUTTON_A)
	t.check(c.phase=="call" and c.options.size()==3 and c.nice(c.scene.answers[0]) in c.options and c.options.filter(func(o):return c.accept(o)).size()==1,"one respectful reply among three cards")
	for i in range(3):
		for hz in [40,60]:
			g.close_overlay();g.profile.d=g.profile.fresh();var d=g.profile.d
			d.storm=true;d.chapter=1;d.trail_id=i;d.immersion=hz==60;d.reduce_motion=hz==40
			g.pos=Vector2(17,21);g.echoes.avoid=-1;g.route_on=hz==60;g.refresh_route()
			var before=d.duplicate(true)
			t.pad(JOY_BUTTON_LEFT_SHOULDER)
			if not t.check(b.active,"wind ride starts"):return
			g.motion_grace=0;b.tick(.05,0)
			t.pad(JOY_BUTTON_DPAD_LEFT if b.side==1 else JOY_BUTTON_DPAD_RIGHT)
			t.check(not b.flying and b.repair!="" and b.reveal and g.pos==Vector2(17,21),"safe wrong direction")
			t.pad(JOY_BUTTON_B)
			t.check(not b.active and before==d,"free exit, no farmable credit")
			t.pad(JOY_BUTTON_LEFT_SHOULDER)
			var turns=0
			for frame in range(20*hz):
				if g.mode=="echo" or not b.active:break
				b.tick(1.0/hz,0)
				if b.active and not b.flying and not b.latch:
					t.pad(JOY_BUTTON_LEFT_SHOULDER)
					t.check(g.last_voice==g.farol.CALLS[b.side],"actual direction replay")
					t.pad(JOY_BUTTON_DPAD_LEFT if b.side==0 else JOY_BUTTON_DPAD_RIGHT)
					turns+=1
					var here=g.pos;g.focus_paused=true;g._physics_process(.1);g.focus_paused=false
					t.check(g.pos==here and b.flying,"pause mid ride")
					if not b.flying:break
				if g.blocked(Vector2i(g.pos.round())):t.check(false,"never cross a wall");break
			print("BRISA ",i," ",hz," ",turns," ",g.mode," ",g.pos)
			t.check(not b.active and g.mode=="echo" and g.echoes.index==i and before==d,"reach chosen ambush without spurious reward")
			g.echoes.leave();t.pad(JOY_BUTTON_LEFT_SHOULDER)
			t.check(not b.active and b.retreat(),"no instant retrigger")
			b.stop()
	g.close_overlay();g.echoes.avoid=-1;g.profile.d=prior;g.pos=start;g.npcs=crowd;g.route_on=true;g.refresh_route()
