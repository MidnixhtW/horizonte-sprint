extends RefCounted

func replies(t):
	var g=t.g
	if not t.check(g.mode=="dialog" and g.dialog.choices.size()==3,"three replies"):return
	if g.dialog.get("think",false):t.pad(JOY_BUTTON_A)
	t.check(g.ui.reply_help(g.dialog)=="","translation waits for Y")
	t.pad(JOY_BUTTON_Y)
	var meanings=[]
	for i in range(3):
		var text=g.ui.reply_help(g.dialog)
		t.check(text!="" and text not in meanings and g.dialog.help,"supported reply "+str(i))
		meanings.append(text)
		t.pad(JOY_BUTTON_DPAD_DOWN)

func run(t):
	var g=t.g
	var old=g.profile.d;var place=g.pos;var crowd=g.npcs.duplicate(true)
	g.close_overlay()
	g.profile.d=g.profile.fresh()
	var d=g.profile.d
	d.storm=true;d.english=false;d.chapter=1
	g.farol.begin()
	t.pad(JOY_BUTTON_DPAD_LEFT)
	t.check(g.farol.early and g.farol.phase=="demo" and g.farol.step==0,"wait for Emily")
	g.close_overlay()
	g.echoes.state="won";g.echoes.assisted=true;g.echoes.action("hz_y")
	t.check(g.echoes.assisted,"victory translation stays visible")
	d.chapter=4
	g.pos=g.storm.center()
	t.check(g.storm.slot()==-1,"center is not a direction")
	g.pos+=Vector2(-.28,.55)
	t.check(g.storm.slot()==3 and g.nearest().kind=="wind","approach left of chest")
	g.pos=g.storm.center()+Vector2(.28,-.55)
	t.check(g.storm.slot()==1,"mirror approach")
	d.chapter=5;d.roofs=true
	for n in g.npcs:
		if n.id=="rivera":n.x=23;n.y=22
	g.pos=Vector2(22.13,21.25)
	t.check(g.nearest().get("id","")=="rivera","witness before shortcut")
	g.talk("rivera");replies(t)
	# The old «Bien, Baye…» reply translations are retired with the lantern trail.
	for line in ["Bien, Baye. ¿Usted sabe qué pasó con el farol?","Bien, Baye. ¿Usted quiere comprar un farol?","Son las tres, Baye."]:
		t.check(not g.ui.REPLY_HELP.has(line),"no old Baye reply row: "+line)
	g.close_overlay();g.family.call={}
	d.chapter=7;g.talk("rivera");replies(t)
	t.check("X" in g.combat_tip("guard"),"explain shield response")
	g.close_overlay();g.npcs=crowd;g.pos=place;g.profile.d=old
