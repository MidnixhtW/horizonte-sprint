extends RefCounted
# The ending: the last boss win plays it, every screen is reachable by pad, B and ≡ skip it,
# it pays nothing, the family rules hold, the barrio keeps working afterwards and the
# Bitácora plays it again.

func run(t):
	var g=t.g;var L=g.living;var E=g.ending
	var saved=g.profile.d.duplicate(true);var saved_pos=g.pos
	if not g.room_id.is_empty():g.leave_room()
	g.close_overlay();g.chapter_chase={}
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	t.check(not E.unlocked(),"no ending before the last boss")
	g.open_journal();t.pad(JOY_BUTTON_X)
	t.check(g.mode=="journal","the Bitácora has no ending before the last boss")
	g.close_overlay()
	# Family rules in the script itself.
	var everyone=[]
	for b in E.BEATS:
		everyone.append(str(b.get("es",""))+" "+str(b.get("en","")))
		if b.has("who"):t.check(b.who in E.TABLE or b.who in E.CALL or b.who=="hero","ending speaker is at the table or on the call: "+str(b.who))
	for pair in E.credits_lines():everyone.append(str(pair[0])+" "+str(pair[1]))
	var all_text=" ".join(everyone)
	t.check(not all_text.to_lower().contains("baye"),"Baye is never placed in the ending")
	t.check(E.CALL==["rina","tachi"] and not "rina" in E.TABLE and not "tachi" in E.TABLE,"Rina and Tachi only by video call")
	t.check(all_text.contains("videollamada desde Florida"),"the call is said to come from Florida")
	t.check(not all_text.contains(" - ") and not all_text.contains("—") and not all_text.contains("–"),"no dashes as punctuation in the ending copy")
	for b in E.BEATS:
		if b.get("voiced",false):t.check(g.content.voices.has(str(b.es)),"voiced ending line keeps its recorded text: "+str(b.es))
	t.check(E.credits_lines()[0][0].begins_with("Hecho con cariño"),"credits open with the family line")
	# Win the last boss for real: card, chase, catch, leave.
	t.won_rows(13)
	g.profile.d.chapters["c14"]={"stars_best":2,"train_done":true,"boss_won":false,"elite_won":false,"ribbon":false}
	var cash=int(g.profile.d.cash);var xp=int(g.profile.d.xp)
	g.open_chapter("c14");t.pick("c14","boss")
	if not t.check(g.mode=="chase" and g.chase.phase=="run","the c14 boss starts its La Sombra chase"):
		g.profile.d=saved;g.pos=saved_pos;g.close_overlay();return
	g.chase.caught=true;g.chase.phase="end";g.chapter_chase_check()
	t.check(L.chapter_row("c14").boss_won and E.unlocked(),"a catch wins the last boss")
	var paid_cash=int(g.profile.d.cash);var paid_xp=int(g.profile.d.xp)
	t.check(paid_cash>cash and paid_xp>xp,"the boss pays its fixed reward once")
	g.chase.leave();g.chapter_chase_check()
	t.check(g.mode=="ending" and E.beat==0 and E.scene()=="capstone","chapter 14 gets its own end card before the ending")
	var ribbons=E.capstone_ribbons()
	t.check(ribbons.size()==14 and ribbons.all(func(r):return r.won),"the capstone card shows all fourteen ribbons won")
	t.check(E.CAPSTONE.who=="emily" and g.content.voices.has(str(E.CAPSTONE.es)),"the capstone line is Emily's recorded line, word for word")
	t.check(not str(E.CAPSTONE.es).to_lower().contains("baye"),"no Baye on the capstone card")
	t.pad(JOY_BUTTON_DPAD_LEFT)
	t.check(E.scene()=="capstone","left does not step back past the capstone")
	t.pad(JOY_BUTTON_A)
	t.check(g.mode=="ending" and E.beat==0 and E.scene()=="fiesta","A on the capstone starts the ending at the lanterns")
	t.check(g.chapter_chase.is_empty(),"the chase hook is cleared")
	t.check(g.profile.d.ending_pending==true,"the first ending stays pending in the save until it ends")
	# Walk it with the pad: lanterns, the dinner, the recap, the credits.
	var seen=[]
	for i in range(E.BEATS.size()+2):
		if g.mode!="ending":break
		if not E.scene() in seen:seen.append(E.scene())
		if E.scene()=="credits":break
		t.pad(JOY_BUTTON_A)
	t.check(seen==["fiesta","cena","recap","credits"],"every ending screen in order by pad: "+str(seen))
	t.check(g.mode=="ending" and E.scene()=="credits","the credits are reachable by pad")
	var rows=E.recap_rows()
	t.check(rows.size()==14 and str(rows[0].es)==str(L.chapters[0].can_do[0]) and str(rows[0].en)==str(L.chapters[0].can_do[1]),"recap lists the fourteen chapter can-dos, Spanish first")
	t.pad(JOY_BUTTON_LEFT_SHOULDER);t.pad(JOY_BUTTON_Y)
	t.check(not E.help,"Y hides the English sub-lines")
	t.pad(JOY_BUTTON_Y)
	t.check(E.help,"Y brings them back")
	t.check(int(g.profile.d.chapter)==9,"the story chapter reaches the end")
	t.pad(JOY_BUTTON_A)
	t.check(g.mode=="world","A on the credits returns to the barrio")
	t.check(g.profile.d.ending_pending==false,"finishing the ending clears the pending mark")
	t.check(int(g.profile.d.cash)==paid_cash and int(g.profile.d.xp)==paid_xp,"the ending pays nothing and takes nothing")
	t.check(g.toast_text.contains("Órdenes"),"the return toast names what is still open")
	t.check(g.objective().contains("Órdenes") and not g.objective_en().is_empty(),"the post-game objective points at Órdenes de hoy")
	# The post-game barrio: Órdenes, the Clinic, replays and La Sombra keep working.
	t.press("hz_orders")
	t.check(g.mode=="orders" and g.orders.active,"Órdenes de hoy opens after the ending")
	g.orders.close()
	g.orders.open_clinic()
	t.check(g.mode=="orders" and g.orders.phase=="clinic","the Clinic opens after the ending")
	g.orders.close()
	t.check(g.mode=="world","closing the hub leaves the barrio")
	g.open_chapter("c01")
	t.check("boss" in t.menu_ids("c01") and "elite" in t.menu_ids("c01"),"chapter replays stay open")
	g.close_overlay()
	g.chase.open()
	t.check(g.mode=="chase","La Sombra still runs after the ending")
	g.chase.leave()
	# A later c14 win does not replay the ending by itself.
	g.open_chapter("c14");t.pick("c14","boss")
	if g.mode=="chase":
		g.chase.caught=true;g.chase.phase="end";g.chapter_chase_check()
		g.chase.leave();g.chapter_chase_check()
		t.check(g.mode=="chapter" and g.chapter_id=="c14","a later c14 win goes back to the card")
	g.close_overlay();g.chapter_chase={}
	# The Bitácora plays it again; B skips back to the Bitácora, ≡ skips too.
	g.open_journal();t.pad(JOY_BUTTON_X)
	t.check(g.mode=="ending" and E.beat==0 and E.scene()=="fiesta","Bitácora X plays the ending again, straight to the lanterns")
	t.check(E.back_to=="journal" and g.profile.d.ending_pending==false,"a Bitácora replay returns to the Bitácora and is never pending")
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_B)
	t.check(g.mode=="journal","B skips the ending back to the Bitácora")
	t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_START)
	t.check(g.mode=="journal","≡ skips the ending too")
	g.close_overlay()
	# Skipping straight after the boss also lands in the barrio.
	E.open();t.pad(JOY_BUTTON_B)
	t.check(g.mode=="world" and E.beat==0,"B skips the whole ending to the barrio")
	# Closed in the middle of the ending: Continue on the title plays it again from the start.
	E.open();t.pad(JOY_BUTTON_A)
	g.close_overlay();g.mode="title";g.selected=0;g.input_delay=0
	t.pad(JOY_BUTTON_A)
	t.check(g.mode=="ending" and E.beat==0 and E.back_to=="world" and E.scene()=="capstone","a save left mid-ending replays it on Continue, capstone first")
	t.pad(JOY_BUTTON_B)
	t.check(g.mode=="world" and g.profile.d.ending_pending==false,"skipping it clears the mark")
	# The credits keep the lantern festival one press away.
	E.open()
	for i in range(E.BEATS.size()):t.pad(JOY_BUTTON_A)
	t.check(E.scene()=="credits","credits reached again")
	t.pad(JOY_BUTTON_X)
	t.check(g.mode in ["festival","dialog"],"X on the credits opens the lantern festival")
	g.close_overlay()
	g.profile.d=saved;g.pos=saved_pos;g.close_overlay();g.chapter_chase={}
