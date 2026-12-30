extends RefCounted

# Exercise the shipped scripts with an isolated profile. Never read or write a player's save.
var checks := 0
var failures := 0

func expect(ok: bool, detail: String) -> bool:
	checks += 1
	if not ok:
		failures += 1
		push_error("FAMILY AUDIT: " + detail)
	return ok

func press(game, action: String):
	game.input_delay = 0
	game.handle(action)

func play_call(game, talk: Dictionary, scenario: String) -> bool:
	var tag = talk.id + " / " + scenario
	var data = game.profile.d
	var before = data.talks.get(talk.id, {"done": 0, "clean": 0}).duplicate()
	var cash = data.cash
	var xp = data.xp
	game.family.dial(talk.who)
	var graded := 0
	for beat in talk.beats:
		if not expect(game.mode == "dialog" and game.dialog.get("line") == beat.line, tag + " line order"):
			return false
		# Read authored text instead of trusting the shuffled answer index.
		var answer = game.dialog.choices.find(beat.choices[0])
		if not expect(answer >= 0, tag + " expected reply available"):
			return false
		if beat.choices.size() > 1:
			graded += 1
			expect(game.dialog.help == (scenario in ["first", "english"]), tag + " translation state")
			if graded == 1 and scenario == "retry":
				game.choose_dialog((answer + 1) % beat.choices.size())
				if not expect(game.dialog.get("wrong", false) and game.dialog.get("line") == beat.line, tag + " wrong reply stays on the line"):
					return false
				expect(data.cash == cash and data.xp == xp, tag + " no reward before completion")
			if graded == 1 and scenario == "hint":
				press(game, "hz_y")
				expect(game.dialog.help, tag + " requested help is visible")
		else:
			expect(game.dialog.correct < 0, tag + " ungraded line")
		for step in range(answer):
			press(game, "hz_down")
		press(game, "hz_a")
	expect(graded > 0, tag + " contains a decision")
	if not expect(game.mode == "world" and game.family.call.is_empty(), tag + " hangs up"):
		return false
	var result = data.talks.get(talk.id, {})
	expect(result.get("done") == before.done + 1, tag + " exactly one completion")
	expect(result.get("clean") == before.clean + int(scenario == "clean"), tag + " independent recall score")
	expect(data.cash == cash + (15 if not before.done else 5) and data.xp == xp + (12 if not before.done else 5), tag + " correct payout")
	expect(game.family.talked_today(talk.who), tag + " daily call recorded")
	var saved = data.talks.duplicate(true)
	cash = data.cash
	xp = data.xp
	game.family.dial(talk.who)
	return expect(game.mode == "world" and data.cash == cash and data.xp == xp and data.talks == saved, tag + " same-day redial blocked")

func run(g) -> int:
	checks = 0
	failures = 0
	var game = g.get_script().new()
	game.test_mode = true
	game.content = g.content
	game.profile = g.profile.get_script().new(g.content, true)
	game.family = g.family.get_script().new(game)
	game.profile.d.chapter = 9
	var talks = game.family.talks
	expect(talks.size() >= 15, "all original conversations present")
	var completed := 0
	# Every pass must rotate through the whole catalog without seeding any learned keys.
	for scenario in ["first", "clean", "retry", "hint", "english", "clean"]:
		game.profile.d.english = scenario == "english"
		var visited = {}
		for person in game.family.people:
			var count = talks.filter(func(t): return t.who == person.id).size()
			for index in range(count):
				var talk = game.family.next_talk(person.id)
				if not expect(not talk.is_empty() and not visited.has(talk.id), person.id + " rotation in " + scenario):
					break
				visited[talk.id] = true
				if not play_call(game, talk, scenario):
					break
				completed += 1
				game.profile.d.day += 1
				expect(not game.family.talked_today(person.id), talk.id + " next day unlocked")
		expect(visited.size() == talks.size(), scenario + " full catalog")
		# Simulate JSON save/load between passes, including numeric conversion.
		var restored = game.profile.normalise(JSON.parse_string(JSON.stringify(game.profile.d)))
		expect(restored.talks == game.profile.d.talks, scenario + " scores preserved on reload")
		game.profile.d = restored
	for talk in talks:
		var row = game.profile.d.talks.get(talk.id, {})
		expect(row.get("clean") == 2 and row.get("done") == 6, talk.id + " final scores")
	# A less familiar conversation should outrank an earlier fully learned one.
	for person in game.family.people:
		var options = talks.filter(func(t): return t.who == person.id)
		if options.size() < 2: continue
		var last_id = options.back().id
		if not game.profile.d.talks.has(last_id): continue
		game.profile.d.talks[last_id].clean = 1
		expect(game.family.next_talk(person.id).get("id") == last_id, person.id + " least familiar call first")
		var saved = game.profile.d.talks.duplicate(true)
		var cash = game.profile.d.cash
		game.family.dial(person.id)
		if expect(game.mode == "dialog", person.id + " redial on new day"):
			press(game, "hz_b")
			expect(game.mode == "world" and game.profile.d.talks == saved and game.profile.d.cash == cash and not game.family.talked_today(person.id), person.id + " no payout or lockout on hangup")
	# The story witness still answers if his normal call was already used today.
	game.profile.d.chapter = 5
	game.profile.d.calls.baye = game.profile.d.day
	game.family.dial("baye")
	if expect(game.mode == "dialog" and game.family.call.get("talk", {}).get("id") == game.family.story.id, "Baye story bypasses lockout"):
		for beat in game.family.story.beats:
			if game.mode != "dialog": break
			game.choose_dialog(game.dialog.choices.find(beat.choices[0]))
		expect(game.profile.d.clues.count("okafor") == 1 and not game.profile.d.talks.has(game.family.story.id), "story clue isolated from regular scores")
		game.family.dial("baye")
		expect(game.mode == "world" and game.profile.d.clues.count("okafor") == 1, "Baye returns to daily limit")
	game.profile.d=game.profile.fresh()
	game.profile.d.chapter=9
	for person in game.family.people:
		for index in range(talks.filter(func(t):return t.who==person.id).size()):
			var t=game.family.next_talk(person.id)
			game.family.open()
			game.selected=game.family.people.find(person)
			press(game,"hz_x")
			for beat in t.beats:
				if beat.choices.size()>1:
					expect(game.dialog.get("think",false),"answer first "+t.id)
					var cursor=game.family.call.beat
					game.choose_dialog(game.dialog.correct)
					expect(game.family.call.beat==cursor,"hidden answer cannot skip "+t.id)
					press(game,"hz_a")
					expect(not game.dialog.think,"revealed "+t.id)
					game.choose_dialog(game.dialog.correct)
				else:
					expect(game.dialog.has("follow"),"open question "+t.id)
					press(game,"hz_x");expect(game.dialog.example,"example "+t.id)
					press(game,"hz_y");expect(game.dialog.help,"question translation "+t.id)
					press(game,"hz_a");expect(not game.dialog.has("follow"),"farewell "+t.id)
					press(game,"hz_a")
			expect(game.mode=="world" and game.profile.d.talks[t.id].clean==0,"spoken practice never auto-graded "+t.id)
			completed+=1;game.profile.d.day+=1
	var line=talks[0].beats[0].line
	expect(game.family.can_listen(line,1,true),"clean call permits audio")
	expect(not game.family.can_listen(line,0,true) and not game.family.can_listen(line,1,false),"novice and silent fallback")
	game.family.dial("rina",true)
	game.dialog.listen=true;game.dialog.help=false
	press(game,"hz_x")
	expect(game.dialog.transcript and not game.dialog.listen,"X transcript fallback")
	press(game,"hz_a");game.choose_dialog(game.dialog.correct)
	expect(not game.family.call.clean,"transcript is assisted")
	press(game,"hz_b");expect(game.family.call.is_empty(),"oral hangup")
	game.free()
	print("FAMILY AUDIT: %d calls, %d checks, %d failures" % [completed, checks, failures])
	return failures
