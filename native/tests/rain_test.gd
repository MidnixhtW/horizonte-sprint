extends RefCounted
const FACES=[JOY_BUTTON_A,JOY_BUTTON_B,JOY_BUTTON_X]

# Press the face button of the card that shows this line (rain or radio phase).
func send(t,line,_pad=true):
	var r=t.g.relay
	if not t.check(r.options.size()==3,"three reply cards"):return
	var i=r.options.find(line)
	if not t.check(i>=0,"card on screen: "+line):return
	t.pad(FACES[i])

func play(t,pad,n):
	var g=t.g;var r=g.relay;var d=g.profile.d
	if not t.check(r.phase=="rain" and r.rain.turn==0,"rain before rescue"):return
	var before=d.rain_help+d.rain_text
	var obj="el paraguas" if n==1 else "la linterna"
	if not pad:
		t.check(not r.rain.listening,"no silent listening gate")
	if pad:
		t.pad(JOY_BUTTON_Y)
		t.check(r.rain.shown and r.rain.turn==0,"help without skipping")
		send(t,"¿Te presto "+obj+" hasta mañana?")
		t.check("offers" in r.repair and r.tried.size()==1,"wrong lender")
		if n==2:
			send(t,"¿Me prestas la linterna hasta mañana?")
			t.check("usted" in r.repair,"formal recast")
		else:
			send(t,"¿Me prestas el paraguas?")
			t.check("long" in r.repair,"say how long")
		t.pad(JOY_BUTTON_START);d.relay=r.restore(JSON.parse_string(JSON.stringify(d.relay)));g.talk("boone")
		t.check(r.rain.helped and r.tried.is_empty(),"support survives reentry with fresh cards")
		send(t,"¿Me prestas el paraguas hasta mañana?" if n==1 else "¿Me presta la linterna hasta mañana?")
		t.check(r.rain.turn==1,"counteroffer follows request")
		send(t,"Te lo devuelvo esta tarde." if n==1 else "Se la devuelvo esta noche.")
		t.check(r.rain.turn==1 and "new time" in r.repair,"old deal rejected")
		send(t,"¿A qué hora?")
		t.check(r.rain.turn==2,"ask for exact time")
		send(t,"A las tres." if n==1 else "A las ocho.")
		t.check(r.phase=="rain" and r.rain.turn==2,"wrong time")
		send(t,"A las ocho." if n==1 else "A las tres.")
		t.check(d.rain_help==n,"guided reply")
	else:
		send(t,"¿Me prestas el paraguas hasta mañana?" if n==1 else "¿Me presta la linterna hasta mañana?")
		t.check(r.rain.turn==1,"request accepted")
		send(t,"Te lo devuelvo esta noche." if n==1 else "Se la devuelvo esta tarde.")
		t.check(n!=2 or d.rain_text>0,"unaided reply")
	t.check(d.rain_help+d.rain_text==before+1,"one exchange")
	t.pad(JOY_BUTTON_START);d.relay=r.restore(JSON.parse_string(JSON.stringify(d.relay)));g.talk("boone")
	t.check(r.phase=="radio" and d.rain_help+d.rain_text==before+1,"keep borrowed gear without duplicate credit")
