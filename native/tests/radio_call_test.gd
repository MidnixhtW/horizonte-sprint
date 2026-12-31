extends RefCounted

# Drive the real controller bindings with both relationships and shuffled replies.
func run(t):
	var g=t.g
	var c=g.chase
	var saved=g.profile.d
	var mode=g.mode
	var clock=c.today
	g.mode="chase"
	c.spot=0
	c.today=20000
	for who in ["marsh","ruiz","vega"]:
		for path in ["first","peek","wrong","gloss","silent"]:
			g.profile.d=g.profile.fresh()
			g.profile.d.english=path=="gloss"
			g.profile.d.voice=path!="silent"
			var row={"wins":1,"clean":0,"step":2,"stamp":19980}
			if who!="marsh":c.data().runs["0"]=row
			c.begin()
			var original=c.question("0",int(who!="vega")).replies.duplicate(true)
			var call={"kind":"gate","id":"0","which":int(who!="vega")}
			if who=="marsh":
				var pair=c.beats.filter(func(b):return b.has("radio"))
				t.check(pair.size()==2 and pair[0].radio==who and pair[1].radio in ["vega","ruiz"],"model before transfer")
				call.radio=who
			else:call.old=true
			c.beats=[call]
			c.next_beat()
			c.gap=70
			c.charge=1
			var b=c.beat
			t.check(b.radio==who and g.content.voices.has(b.q.ask) and g.content.voices.has(b.q.react),"recorded caller and reaction")
			t.check(b.q.replies.all(func(a):return g.content.voices.has(a[0])),"all reply previews have voice clips")
			t.pad(JOY_BUTTON_RIGHT_SHOULDER)
			t.check(not c.choosing() and not b.done,"no early submit during the call")
			for i in range(480):c.tick(1.0/60)
			t.pad(JOY_BUTTON_X)
			t.check(c.choosing() and c.gap==70 and c.charge==1,"no passive win or wasted dash while choosing")
			t.check(b.helped==(who=="marsh" or path=="gloss"),"worked example and gloss are guided")
			t.pad(JOY_BUTTON_START)
			t.pad(JOY_BUTTON_RIGHT_SHOULDER)
			t.check(not b.done and c.paused,"cannot send while paused")
			t.pad(JOY_BUTTON_A)
			if path=="peek":
				t.pad(JOY_BUTTON_Y)
				t.check(b.lit and b.helped,"request a model")
			if path=="wrong":
				for i in [1,2,1]:
					c.lane=b.order.find(i)
					t.pad(JOY_BUTTON_LEFT_SHOULDER)
					t.check(g.last_voice==b.q.replies[i][0],"hear selected words")
					t.pad(JOY_BUTTON_RIGHT_SHOULDER)
					var cue="ends" if i==2 else ("Camilo" if who=="vega" else c.NAMES[who])
					t.check(c.choosing() and b.lit and b.correction.contains(cue),"explain who or why instead of generic rejection")
					t.check(c.gap==70 and c.charge==1,"retries do not farm progress")
			for move in range(2):
				if c.lane!=b.right:t.pad(JOY_BUTTON_DPAD_LEFT if c.lane>b.right else JOY_BUTTON_DPAD_RIGHT)
			t.pad(JOY_BUTTON_RIGHT_SHOULDER)
			var independent=who!="marsh" and path in ["first","silent"]
			t.check(b.done and g.last_voice.ends_with("¿Y tú?" if who=="vega" else "¿Y usted?"),"answer addresses caller")
			var gap=c.gap
			t.pad(JOY_BUTTON_RIGHT_SHOULDER)
			t.check(c.gap==gap and c.charge==1+int(independent),"one reward for independent choice only")
			if who!="marsh":
				var restored=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
				# A miss or a helped answer keeps the step it earned (misses cost nothing) and the line comes back sooner.
				t.check(restored.chase.runs["0"].step==(3 if independent else 2),"review interval updates once across reload")
			t.check(c.question("0",b.which).replies==original and g.profile.d.air.calls.is_empty() and g.profile.d.written==0,"no mutation or production credit")
	c.today=clock
	c.phase="pick"
	g.mode=mode
	g.profile.d=saved
