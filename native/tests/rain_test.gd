extends RefCounted

func send(t,line,pad):
	var g=t.g;var r=g.relay
	if pad:
		if not r.rain.bank_open:t.pad(JOY_BUTTON_A)
		for word in line.split(" "):
			if not t.check(word in r.bank and r.rain.GLOSS.has(word),"available word "+word):return
			for i in range(r.bank.size()):
				if r.bank[r.cursor]==word:break
				t.pad(JOY_BUTTON_DPAD_RIGHT)
			t.pad(JOY_BUTTON_A)
		t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	else:
		for ch in line+"\n":
			var e=InputEventKey.new();e.pressed=true;e.unicode=ch.unicode_at(0)
			e.keycode=KEY_ENTER if ch=="\n" else ch.to_upper().unicode_at(0)
			g.input_delay=0;g._input(e)

func play(t,pad,n):
	var g=t.g;var r=g.relay;var d=g.profile.d
	if not t.check(r.phase=="rain" and r.rain.turn==0,"rain before rescue"):return
	var before=d.rain_help+d.rain_text
	if not pad:
		t.check(not r.rain.listening,"no silent listening gate")
	if pad:
		send(t,"¿Puedes repetir?",false)
		t.check(r.rain.shown and r.rain.turn==0,"repeat without skipping")
		send(t,"Te presto el paraguas hasta mañana",false)
		t.check("offers" in r.repair,"wrong lender")
		send(t,"No me prestas el paraguas hasta mañana",false)
		t.check(r.rain.turn==0,"negated request")
		if n==2:
			send(t,"me prestas la linterna hasta mañana",false)
			t.check("usted" in r.repair,"formal recast")
		t.pad(JOY_BUTTON_B);d.relay=r.restore(JSON.parse_string(JSON.stringify(d.relay)));g.talk("boone")
		t.check(r.rain.helped,"support survives reentry")
		send(t,"me prestas el paraguas hasta mañana" if n==1 else "me presta la linterna hasta mañana",true)
		t.check(r.rain.turn==1,"counteroffer follows request")
		send(t,"mañana",false)
		t.check(r.rain.turn==1 and "late" in r.repair,"old deal rejected")
		send(t,"a qué hora",true)
		t.check(r.rain.turn==2,"ask for exact time")
		send(t,"a las tres" if n==1 else "a las ocho",true)
		t.check(r.phase=="rain" and r.rain.turn==2,"wrong time")
		send(t,"a las ocho" if n==1 else "a las tres",true)
		t.check(d.rain_help==n,"guided text")
	else:
		send(t,"Andrés, ¿podrías prestarme un paraguas hasta mañana?" if n==1 else "Doña Rosa, ¿me puede prestar su linterna hasta mañana, por favor?",false)
		t.check(r.rain.turn==1,"natural alternative")
		send(t,"Sí, te lo devuelvo esta noche." if n==1 else "Esta tarde se la devuelvo.",false)
		t.check(n!=2 or d.rain_text>0,"typed reply")
	t.check(d.rain_help+d.rain_text==before+1,"one exchange")
	t.pad(JOY_BUTTON_B);d.relay=r.restore(JSON.parse_string(JSON.stringify(d.relay)));g.talk("boone")
	t.check(r.phase=="radio" and d.rain_help+d.rain_text==before+1,"keep borrowed gear without duplicate credit")
