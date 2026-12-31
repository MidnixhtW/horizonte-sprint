extends RefCounted
var game
var out=""
func capture(name:String):
	game.ui.queue_redraw()
	await game.get_tree().process_frame
	await RenderingServer.frame_post_draw
	await game.get_tree().process_frame
	await RenderingServer.frame_post_draw
	var im=game.get_viewport().get_texture().get_image()
	if im==null or im.is_empty():
		push_error("No rendered screenshot: "+name);return
	var err=im.save_png(out.path_join(name+".png"))
	print("VISUAL ",name," ",im.get_size()," save=",err)
func run(g):
	game=g
	var args=OS.get_cmdline_user_args()
	var idx=args.find("--qa-dir")
	if idx<0 or idx+1>=args.size() or not DisplayServer.get_name() in ["X11","Windows","macOS","Wayland"]:
		print("VISUAL requires a graphical display and --qa-dir");g.get_tree().quit(2);return
	out=args[idx+1]
	DirAccess.make_dir_recursive_absolute(out)
	g.profile.d=g.profile.fresh();g.mode="title";g.selected=0
	await capture("01-title")
	g.close_overlay();g.pos=Vector2(17,21);g.view.world_cam.position=g.view.target_camera()
	await capture("02-world")
	g.talk("boone")
	await capture("03-opening-dialogue")
	g.close_overlay();g.profile.d.chapter=9;g.profile.d.cash=350
	g.journey.open();await capture("04-expeditions")
	g.journey.start("barrio");g.journey.open();await capture("05-expedition-clue")
	g.journey.hint();await capture("06-expedition-hint")
	g.journey.menu_action(2)
	g.journey.start_puzzle(g.journey.by_concept["v4_key"],"review",Callable())
	await capture("07-sentence-construction")
	g.journey.puzzle.tried=[1];g.journey.puzzle.wrong=true;g.journey.puzzle.help=true
	await capture("08-construction-hint")
	g.close_overlay();g.open_journal();g.selected=8;await capture("09-journal")
	g.open_shop(1);await capture("10-shop")
	g.open_settings();await capture("11-settings")
	g.close_overlay();g.start_battle(false,"huerto");await capture("12-combat")
	g.pause_battle(true);await capture("13-fight-pause")
	g.leave_battle();g.profile.d.chapter=5;g.profile.d.clues=["rivera","bell"]
	await capture("14-call-objective")
	g.open_journal();await capture("15-journal-call")
	g.family.open();await capture("16-family")
	g.family.dial("baye");g.choose_dialog(g.dialog.correct);await capture("17-baye-call")
	g.close_overlay();g.profile.d.chapter=9;g.family.open();g.selected=0;await capture("18-family-rina")
	g.family.dial("rina");await capture("19-rina-call")
	g.close_overlay();g.open_review();await capture("20-review")
	g.open_settings();g.selected=8;g.setting(8);await capture("21-restart")
	g.close_overlay();g.talk("rivera");await capture("22-andres")
	g.close_overlay();g.duel.begin(true);await capture("23-live")
	g.duel.action("hz_a");await capture("24-warning")
	g.duel.pause=true;await capture("25-pause")
	g.duel.exit();g.close_overlay()
	g.profile.d.expedition={};g.journey.start("barrio")
	if not g.journey.active().is_empty():
		g.pos=g.journey.origin();g.journey.visit("mural");await capture("26-search")
	g.close_overlay();g.open_shop(1)
	for i in range(g.shop_items().size()):
		if g.shop_items()[i].id=="pet_duck":g.shop_focus=i
	await capture("27-duck-shop")
	g.close_overlay();g.open_shop(0)
	for i in range(g.shop_items().size()):
		if g.shop_items()[i].id=="atelier_festival_0":g.shop_focus=i
	await capture("28-outfit-shop")
	g.close_overlay();g.open_shop(1)
	for i in range(g.shop_items().size()):
		if g.shop_items()[i].id=="c2_pets_0_0":g.shop_focus=i
	g.shop_detail=true
	await capture("29-collection-pet-perk")
	g.close_overlay();g.open_shop(1);g.shop_filter=2
	await capture("30-shop-filter")
	g.close_overlay();g.open_chest("c1")
	g.chest_elapsed=1
	await capture("31-chest-open")
	g.close_overlay();g.profile.d.expedition={};g.job={};g.pos=Vector2(17,21);g.hunt.start()
	g.view.world_cam.position=g.view.target_camera()
	await capture("32-hunt-grass")
	g.get_tree().quit()
