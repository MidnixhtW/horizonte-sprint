extends Node
const Content = preload("res://src/content.gd")
const Profile = preload("res://src/profile.gd")
const WorldView = preload("res://src/world_view.gd")
const UI = preload("res://src/interface.gd")
const Living = preload("res://src/living.gd")
const Journey = preload("res://src/journey.gd")
const Recall = preload("res://src/recall.gd")
const Guides = preload("res://src/local_guides.gd")
const Family = preload("res://src/family.gd")
const CARE = [
	["Tu compañero tiene sed. ¿Qué haces?","Your companion is thirsty. What do you do?","Le doy agua fresca.","Le doy una manta.","Le cierro la puerta."],
	["Hace mucho calor. Busca un lugar a la sombra.","It's very hot. Find shade.","Voy a la sombra.","Me quedo al sol.","Enciendo la estufa."],
	["El plato está vacío. Es hora de comer.","The bowl is empty. Time to eat.","Le sirvo comida.","Guardo la correa.","Abro el libro."],
	["Hay barro en sus patas. ¿Qué necesitas?","There's mud on its paws. What do you need?","Un paño limpio.","Una moneda.","Una cuchara."],
	["Tu compañero está cansado. Deja que descanse.","Your companion is tired. Let it rest.","Lo dejo descansar.","Lo hago correr.","Lo despierto."],
	["Se acerca una tormenta. Busca refugio.","A storm is coming. Find shelter.","Entro a un lugar cubierto.","Salgo bajo la lluvia.","Espero en el agua."],
	["La veterinaria pide una cita para mañana.","The vet asks for an appointment tomorrow.","¿A qué hora podemos venir?","¿Dónde está el café?","¿Cuánto cuesta la camisa?"],
	["Tu compañero tiene miedo del ruido.","Your companion is afraid of the noise.","Tranquilo, estoy aquí.","¡Corre más rápido!","¡Vete de aquí!"],
	["Es tarde. Regresen juntos a casa.","It's late. Go home together.","Volvemos a casa.","Salimos del barrio.","Nos quedamos en la calle."],
	["Busca un recipiente para el agua.","Find a container for water.","Busco un tazón.","Busco un sombrero.","Busco una lámpara."],
	["Alguien te ofrece ayuda. Responde con cortesía.","Someone offers to help. Reply politely.","Muchas gracias por tu ayuda.","No me importa.","Déjame en paz."],
	["Tu compañero está enfermo. ¿A quién llamas?","Your companion is ill. Who do you call?","A la veterinaria.","Al panadero.","Al carpintero."],
	["Lleva a tu compañero por el camino seguro.","Take your companion along the safe path.","Vamos por el sendero.","Cruzamos sin mirar.","Nos metemos en el tráfico."],
	["Un vecino pregunta cómo se llama tu compañero.","A neighbor asks what your companion is named.","Le digo su nombre.","Le digo la hora.","Le doy la dirección."],
	["Antes de salir, revisa la puerta.","Before leaving, check the door.","Compruebo la puerta.","Compro una flor.","Sirvo café."],
	["La veterinaria dice que necesita un lugar limpio.","The vet says your companion needs a clean place.","Limpio su espacio.","Dejo la basura allí.","Derramo agua en el suelo."],
	["El refugio está demasiado frío.","The shelter is too cold.","Busco un sitio más cálido.","Abro todas las ventanas.","Pongo hielo en el suelo."],
	["Ya ha comido, bebido y descansado.","They have eaten, drunk and rested.","Todo está bien.","No tiene agua.","Todavía no ha comido."]]
const GOODS = {"tinto":"Tinto","leche":"Leche","azucar":"Azúcar","arepa":"Arepa","agua":"Agua","pan":"Pan","papel":"Papel","cuerda":"Cuerda","vela":"Vela"}
const GOODS_EN = {"tinto":"Black coffee","leche":"Milk","azucar":"Sugar","arepa":"Corn cake","agua":"Water","pan":"Bread","papel":"Paper","cuerda":"Cord","vela":"Candle"}
const CAT = ["fits","pets","gear","home","business"]
const CAT_LABEL = ["Vestuario","Compañeros","Equipo","Mi casa","Inversiones"]
const JOURNAL_ROWS = 13
var content
var living
var journey
var orders_duo=preload("res://src/double_order.gd").new(self)
var duel=preload("res://src/duel.gd").new(self)
var family
var last_answer_clean=false
var settings_back="world"
var leave_ask=0.0
var tts_voice=""
var profile
var ambience: AudioStreamPlayer
var motion_grace=0.0
var route_wait=0.0
var trigger_latch={}
var map: Array
var builds: Array
var npcs: Array
var view
var ui
var pos=Vector2(17,21)
var pet_pos=Vector2(17,22)
var room_id=""
var room_data: Dictionary={}
var return_pos=Vector2(17,21)
var facing=1
var moving=false
var walk_phase=0.0
var mode="world"
var selected=0
var dialog: Dictionary={}
var dialog_callback: Callable
var context: Dictionary={}
var target: Dictionary={}
var route_on=true
var festival=preload("res://src/festival.gd").new(self)
var ending=preload("res://src/ending.gd").new(self)
var voices=preload("res://src/voices.gd").new(self)
var city=preload("res://src/city.gd").new(self)
var relay=preload("res://src/relay.gd").new(self)
var hunt=preload("res://src/hunt.gd").new(self)
var coast=preload("res://src/coast.gd").new(self)
var chase=preload("res://src/chase.gd").new(self)
var farol=preload("res://src/farol.gd").new(self)
var brisa=preload("res://src/brisa.gd").new(self)
var storm=preload("res://src/storm.gd").new(self)
var radio=preload("res://src/radio.gd").new(self)
var echoes=preload("res://src/echoes.gd").new(self)
var plaza=preload("res://src/plaza.gd").new(self)
var chained=false
# Chapter shell: the open chapter card, the training fight (src/training.gd) and a pending La Sombra boss.
var training=null
# Today's orders hub (src/orders.gd), El Director's barrio lessons and Ritmo's in-fight pacing.
var orders=null
var director=null
var ritmo=null
var chapter_id=""
var chapter_chase: Dictionary={}
var burst_left=0.0
var burst_wait=0.0
var burst_vector=Vector2.ZERO
var flow_flash=0.0
var burst_flow=false
func burst(axis:Vector2):
	if mode!="world" or not room_id.is_empty() or axis.length()<.2 or burst_left>0:return
	if burst_wait>0 and (not profile.d.roofs or chained):
		if not profile.d.air.boost:return
		profile.d.air.boost=false
		checkpoint()
	chained=burst_wait>0
	burst_vector=axis.normalized()
	# Follow the plotted route closely to extend the dash.
	burst_flow=false
	if route_on and not route.is_empty():
		var d=Vector2(route[0])-pos
		var screen_dir=Vector2((d.x-d.y)*40,(d.x+d.y)*20)
		if screen_dir.length()>2 and burst_vector.dot(screen_dir.normalized())>.88:
			burst_flow=true
			flow_flash=.8
	burst_left=.21 if burst_flow else .16
	burst_wait=.50 if echoes.cleared(3) else .76
	pulse(.09,.14,.065)

var route: Array=[]
var route_target=Vector2(-999,-999)
var route_cell=Vector2i(-99,-99)
var route_dirty=false
var lantern_pos=Vector2i(8,13)
var daily_spots: Array=[]
var job: Dictionary={}
var combat: Dictionary={}
var care: Dictionary={}
var review: Dictionary={}
var recall_ui: Dictionary={}
var recall_offered: Dictionary={}
var guide_tab=0
var guide_confirm=false
var guide_clock=0.0
var category=0
var shop_focus=0
var shop_filter=0
var chest_result:Dictionary={}
var chest_elapsed=0.0
var shop_detail=false
var shop_confirm=""
var toast_text=""
var toast_mode="world"
var toast_timer=0.0
var cooldown=0.0
var save_timer=0.0
var voice: AudioStreamPlayer
var music: AudioStreamPlayer
var fx: AudioStreamPlayer
var voice_end=-1.0
var cached_voice_file=""
var cached_voice:AudioStreamMP3
var last_voice=""
var music_name=""
var focus_paused=false
var gamepad_id=-1
var test_mode=false
var notice_timer=0.0
var input_delay=0.0
var npc_clock=0.0
var stick_last=""
var stick_repeat=0.0
var npc_visual: Dictionary={}
var npc_origin: Dictionary={}

func _ready():
	var args_at_start=OS.get_cmdline_user_args()
	var visual_test="--visual-qa" in args_at_start
	test_mode="--self-test" in args_at_start or visual_test
	content=Content.new()
	profile=Profile.new(content,test_mode)
	coast.rows=content.read_json("coast",[])
	chase.load_data()
	if content.errors.size()>0 or content.world.is_empty():
		push_error("Missing content: "+str(content.errors))
		get_tree().quit(1)
		return
	add_inputs()
	map=content.world.MAP.duplicate(true)
	builds=content.world.BUILD.duplicate(true)
	npcs=content.world.NPCS.duplicate(true)
	for n in npcs:
		npc_origin[n.id]=Vector2i(n.x,n.y);npc_visual[n.id]=Vector2(n.x,n.y)
	add_home()
	living=Living.new(self);living.build_world();journey=Journey.new(self);family=Family.new(self)
	setup_training()
	setup_hub()
	daily_spots=[{"id":"farol_1","p":Vector2i(8,13)},{"id":"farol_2","p":Vector2i(24,14)},{"id":"farol_3","p":Vector2i(30,21)}]
	Engine.max_fps=int(profile.d.settings.get("fps",60))
	# Explicitly keep the initial interaction within reach.
	pos=Vector2(profile.d.x,profile.d.y)
	if blocked(Vector2i(pos.round()),""): pos=Vector2(17,21)
	pet_pos=pos+Vector2(0,1)
	voice=AudioStreamPlayer.new(); voice.volume_db=-3; add_child(voice)
	music=AudioStreamPlayer.new(); music.volume_db=-18; add_child(music)
	fx=AudioStreamPlayer.new(); fx.volume_db=-9; add_child(fx)
	ambience=AudioStreamPlayer.new();ambience.volume_db=-18;add_child(ambience)
	voice.finished.connect(func(): voice_end=-1.0; if_music_volume())
	music.finished.connect(func(): if not music_name.is_empty(): music.play())
	ambience.finished.connect(func(): if ambience.stream!=null:ambience.play())
	if not test_mode:
		var args=OS.get_cmdline_user_args()
		var idx=args.find("--import-save")
		if idx>=0 and idx+1<args.size():
			if not profile.import_legacy(args[idx+1]): announce("No se pudo importar la partida.",3)
			pos=Vector2(profile.d.x,profile.d.y)
	view=WorldView.new(); add_child(view); view.set_up(self)
	ui=UI.new(); ui.game=self
	var layer=CanvasLayer.new();layer.layer=10;add_child(layer);layer.add_child(ui)
	# Resume an in-progress job if the save contains a valid checkpoint.
	if not profile.d.activity.is_empty():
		var saved=profile.d.activity.duplicate(true)
		if saved.get("kind","") in ["cafe","market"]:
			job=saved
			if str(job.get("ticket","")).is_empty():job.ticket=profile.memory.begin(profile.d)
			if profile.d.english:
				job.help=true;job.full_help=true;job.assisted=true
			if profile.d.english:orders_duo.english()
			enter_room("orderly" if saved.kind=="cafe" else "bx",true)
			orders_duo.replay()
			if not saved.get("story", false) and int(profile.d.daily.get(saved.kind,0))>=profile.d.day:
				job={};profile.d.activity={}
	# Normal launch is at a safe exterior position; no stranded activity UI.
	refresh_route()
	play_music("town")
	if profile.d.chapter<9:coast.notice=10
	if profile.d.chapter==0 and living.chapters.is_empty(): announce("Habla con Emily.   ·   Press A beside Emily to talk.",5)
	if visual_test:call_deferred("run_visual_qa")
	elif test_mode: call_deferred("run_self_test")
	elif profile.d.activity.is_empty():mode="title";selected=0

func add_inputs():
	var keys={"hz_track":[KEY_V],"hz_skill":[KEY_F],"hz_left":[KEY_A,KEY_LEFT],"hz_right":[KEY_D,KEY_RIGHT],"hz_up":[KEY_W,KEY_UP],"hz_down":[KEY_S,KEY_DOWN],"hz_a":[KEY_E,KEY_ENTER,KEY_SPACE],"hz_b":[KEY_ESCAPE,KEY_BACKSPACE],"hz_x":[KEY_X],"hz_y":[KEY_Y,KEY_TAB],"hz_lb":[KEY_Q],"hz_rb":[KEY_SHIFT],"hz_menu":[KEY_F1],"hz_prev":[KEY_Z],"hz_next":[KEY_C],"hz_orders":[KEY_O]}
	var buttons={"hz_track":JOY_BUTTON_RIGHT_STICK,"hz_skill":JOY_BUTTON_LEFT_STICK,"hz_a":JOY_BUTTON_A,"hz_b":JOY_BUTTON_B,"hz_x":JOY_BUTTON_X,"hz_y":JOY_BUTTON_Y,"hz_lb":JOY_BUTTON_LEFT_SHOULDER,"hz_rb":JOY_BUTTON_RIGHT_SHOULDER,"hz_menu":JOY_BUTTON_START,"hz_orders":JOY_BUTTON_BACK,"hz_up":JOY_BUTTON_DPAD_UP,"hz_down":JOY_BUTTON_DPAD_DOWN,"hz_left":JOY_BUTTON_DPAD_LEFT,"hz_right":JOY_BUTTON_DPAD_RIGHT}
	for action in keys:
		if not InputMap.has_action(action): InputMap.add_action(action,0.23)
		for key in keys[action]:
			var e=InputEventKey.new();e.physical_keycode=key;InputMap.action_add_event(action,e)
		if buttons.has(action):
			var e=InputEventJoypadButton.new();e.button_index=buttons[action];InputMap.action_add_event(action,e)
	for spec in [["hz_left",JOY_AXIS_LEFT_X,-1.0],["hz_right",JOY_AXIS_LEFT_X,1.0],["hz_up",JOY_AXIS_LEFT_Y,-1.0],["hz_down",JOY_AXIS_LEFT_Y,1.0],["hz_prev",JOY_AXIS_TRIGGER_LEFT,1.0],["hz_next",JOY_AXIS_TRIGGER_RIGHT,1.0]]:
		var e=InputEventJoypadMotion.new();e.axis=spec[1];e.axis_value=spec[2];InputMap.action_add_event(spec[0],e)

func add_home():
	for b in [{"id":"casa_hogar","n":"Mi casa","x":20,"y":32,"w":5,"h":4,"dx":22,"dy":32,"door":"top"},{"id":"casa_muelle","n":"El muelle","x":5,"y":35,"w":5,"h":4,"dx":7,"dy":35,"door":"top"}]:
		builds.append(b)
		for y in range(b.y,b.y+b.h):
			for x in range(b.x,b.x+b.w): map[y][x]="B"
		map[b.dy][b.dx]="D"

func blocked(p: Vector2i, room: String="__current") -> bool:
	if room=="__current": room=room_id
	if room.is_empty():
		if p.y<0 or p.y>=map.size() or p.x<0 or p.x>=map[0].size(): return true
		if living!=null and living.locked(p):return true
		if map[p.y][p.x] in ["#","B","W","~"]: return true
		for n in npcs:
			if int(n.x)==p.x and int(n.y)==p.y: return true
		return false
	if p.x<0 or p.y<0 or p.x>=int(room_data.w) or p.y>=int(room_data.h): return true
	if room_data.get("style","")=="sand" and p.y>=int(room_data.h)-2: return true
	for o in room_data.objects:
		if not o.get("pass",false) and p.x>=int(o.x) and p.x<int(o.x)+int(o.get("w",1)) and p.y>=int(o.y) and p.y<int(o.y)+int(o.get("h",1)): return true
	for a in room_data.actors:
		if p==Vector2i(int(a.x),int(a.y)): return true
	return false

func _physics_process(delta):
	flow_flash=maxf(0,flow_flash-delta)
	if content==null or view==null: return
	if mode=="relay":
		if not focus_paused:relay.tick(delta,Input.get_axis("hz_left","hz_right"))
		return
	if mode=="chase":
		if not focus_paused:chase.tick(delta)
		chapter_chase_check()
		return
	if mode=="farol":
		if not focus_paused:farol.tick(delta)
		return
	if mode=="echo":
		if not focus_paused:echoes.tick(delta,Input.get_axis("hz_left","hz_right"))
		return
	if mode=="ending" and not focus_paused:ending.clock+=delta
	if mode=="festival":
		if not focus_paused:festival.clock+=delta
		return
	if mode=="roof":
		if not focus_paused:plaza.fly(delta)
		return
	if mode=="plaza":
		if not focus_paused:plaza.tick(delta,Input.get_vector("hz_left","hz_right","hz_up","hz_down"))
		return
	if mode=="duel":
		if not focus_paused:duel.tick(delta,Input.get_vector("hz_left","hz_right","hz_up","hz_down"))
		return
	if mode!="world" or focus_paused or motion_grace>0:
		moving=false
		return
	if brisa.active:
		brisa.tick(delta,Input.get_axis("hz_left","hz_right"));return
	if not hunt.spots.is_empty() and (not hunt.available() or hunt.delta(hunt.spots[0]).length()>710):hunt.spots.clear()
	var input=Input.get_vector("hz_left","hz_right","hz_up","hz_down")
	burst_wait=maxf(0,burst_wait-delta)
	if burst_left>0 and room_id.is_empty():
		var dt=minf(burst_left,delta)
		burst_left-=dt
		var v=burst_vector
		var travel=Vector2(v.x/80+v.y/40,-v.x/80+v.y/40)*dt*940
		var count=maxi(1,ceili(travel.length()/.22))
		for part in range(count):
			move_grid(travel/count)
			echoes.explore()
			if mode!="world":break
		return
	if input.length()<.15:
		moving=false
		return
	var speed=234.0*(1+profile.bonus("speed"))
	if Input.is_action_pressed("hz_rb"): speed*=1.53
	var d=Vector2(input.x/80+input.y/40,-input.x/80+input.y/40)*speed*delta
	move_grid(d)
	echoes.explore()

func move_grid(delta: Vector2):
	var before=pos
	var a=Vector2(pos.x+delta.x,pos.y)
	if not blocked(Vector2i(a.round())): pos.x=a.x
	a=Vector2(pos.x,pos.y+delta.y)
	if not blocked(Vector2i(a.round())): pos.y=a.y
	var travelled=pos-before
	moving=travelled.length()>0.0001
	if moving:
		if absf(travelled.x)>absf(travelled.y): facing=0 if travelled.x>0 else 3
		else: facing=1 if travelled.y>0 else 2
		walk_phase+=travelled.length()*3.4
		# Follow the last legal tile without blocking the player.
		if pet_pos.distance_to(pos)>1.05:
			var next=pet_pos.lerp(before,minf(1,travelled.length()*1.9))
			if not blocked(Vector2i(next.round())): pet_pos=next
			elif before.distance_to(pet_pos)>2.2: pet_pos=before
		if pet_pos.distance_to(pos)>4: pet_pos=before
		var cell=Vector2i(pos.round())
		if cell!=route_cell:
			route_cell=cell
			var at=route.find(cell)
			if at>=0:route=route.slice(at+1)
			elif route_on and room_id.is_empty():
				# Never keep pointing back through a wall after a detour.
				route=[];route_dirty=true
				if route_wait<=0:refresh_route();route_wait=.35
	context=nearest()

func _process(delta):
	if ui==null: return
	if mode=="chest":chest_elapsed+=delta
	if not combat.is_empty():combat.impact=maxf(0,float(combat.get("impact",0))-delta)
	toast_timer=maxf(0,toast_timer-delta)
	cooldown=maxf(0,cooldown-delta)
	input_delay=maxf(0,input_delay-delta)
	notice_timer=maxf(0,notice_timer-delta)
	leave_ask=maxf(0,leave_ask-delta)
	motion_grace=maxf(0,motion_grace-delta);route_wait=maxf(0,route_wait-delta)
	if voice.playing and voice_end>=0 and voice.get_playback_position()>=voice_end:
		voice.stop();voice_end=-1; if_music_volume()
	if mode=="training" and training!=null and not focus_paused:training.tick(delta)
	if mode=="orders" and orders!=null and not focus_paused:orders.tick(delta)
	if not chapter_chase.is_empty():chapter_chase_check()
	if mode=="world" and not focus_paused:
		if not test_mode:
			guide_clock+=delta
			if guide_clock>=2.0:
				guide_clock=0.0
				var now=profile.memory.clock_now()
				if toast_timer<=0 and room_id.is_empty() and job.is_empty() and Guides.prompt_due(profile.d.guides,now):
					Guides.prompted(profile.d.guides,now)
					announce("Tu guía tiene una sugerencia. Abre la bitácora → Guías locales.",4)
					checkpoint()
		if director!=null:director.tick(delta)
		# A rank-up from anywhere (a fight, a chase, a lesson) gets its ceremony back in the barrio.
		if orders!=null and job.is_empty() and orders.ceremony_due():
			orders.open();return
		var day_before=profile.d.day
		living.update(delta);update_neighbors(delta)
		update_route()
		if profile.d.day!=day_before:coast.notice=10
		if coast.notice>0 and toast_timer<=0 and room_id=="" and job.is_empty():coast.notice-=delta
		context=nearest()
		update_ambience()
		save_timer+=delta
		if save_timer>=12.0:
			save_timer=0
			checkpoint()
	if mode not in ["world","duel","plaza","roof","echo"] and not focus_paused:
		var direction=""
		for id in Input.get_connected_joypads():
			var stick=Vector2(Input.get_joy_axis(id,JOY_AXIS_LEFT_X),Input.get_joy_axis(id,JOY_AXIS_LEFT_Y))
			if stick.length()>.65:
				direction=("hz_right" if stick.x>0 else "hz_left") if absf(stick.x)>absf(stick.y) else ("hz_down" if stick.y>0 else "hz_up")
				break
		stick_repeat=maxf(0,stick_repeat-delta)
		if direction!="" and (direction!=stick_last or (mode!="farol" and not (mode=="chase" and chase.phase=="run") and stick_repeat<=0)):
			handle(direction);stick_repeat=.35 if direction!=stick_last else .16
		stick_last=direction
	else:stick_last="";stick_repeat=0
	if mode!="world" and ambience!=null and ambience.playing:ambience.stop()
	if view!=null:view.visible=mode!="title"
	ui.queue_redraw()

func update_neighbors(delta: float):
	if not room_id.is_empty() or profile.d.reduce_motion or test_mode:return
	npc_clock+=delta
	for n in npcs:
		var dest=Vector2(n.x,n.y)
		npc_visual[n.id]=Vector2(npc_visual.get(n.id,dest)).lerp(dest,minf(1.0,delta*7))
	if npc_clock<2.5:return
	npc_clock=0.0
	var start=int(Time.get_ticks_msec()/2500)%npcs.size()
	for z in range(3):
		var n=npcs[(start+z)%npcs.size()]
		var from=Vector2i(n.x,n.y)
		if Vector2(from).distance_to(pos)<3.0:continue
		var home=Vector2i(npc_origin[n.id])
		var dirs=[Vector2i(1,0),Vector2i(0,1),Vector2i(-1,0),Vector2i(0,-1)]
		var hour=int(profile.d.minute)/60
		var roles=profile.memory.data.roles.get(n.id,[])
		var schedule=0 if hour<7 else (1 if hour<12 else (2 if hour<18 else 3))
		var bias=1 if "food" in roles else (2 if "trail" in roles else (3 if "care" in roles else 0))
		var slot=posmod(schedule+bias+absi(hash(n.id)),4)
		var goal=home+dirs[slot]*2
		dirs.sort_custom(func(a,b):return (from+a-goal).length_squared()<(from+b-goal).length_squared())
		for dir in dirs:
			var candidate=from+dir
			if Vector2(candidate) in echoes.DENS or Vector2(candidate) in plaza.ROOFS or Vector2(candidate)==plaza.GATE:continue
			if living.site_index.values().any(func(site):return Vector2(candidate).distance_to(Vector2(site.x,site.y))<1.5):continue
			if (candidate-home).length()>2.0 or blocked(candidate,"") or Vector2(candidate).distance_to(pos)<2:continue
			if (candidate-goal).length_squared()>(from-goal).length_squared():continue
			n.x=candidate.x;n.y=candidate.y
			break
	refresh_route()

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and profile!=null and not test_mode:
		if mode=="chase" and chase.phase=="run":chase.paused=true
		focus_paused=true;checkpoint()
		if voice:voice.stream_paused=true
		if music:music.stream_paused=true
		if ambience:ambience.stream_paused=true
	if what==NOTIFICATION_APPLICATION_FOCUS_IN and profile!=null:
		input_delay=.15;motion_grace=.25;trigger_latch.clear()
	if what==NOTIFICATION_WM_CLOSE_REQUEST and profile!=null:
		checkpoint()

func checkpoint():
	if mode=="relay" and relay.watching:return
	if room_id.is_empty():
		profile.d.x=pos.x;profile.d.y=pos.y
	else:
		profile.d.x=return_pos.x;profile.d.y=return_pos.y
	profile.d.room=""
	profile.d.activity=job.duplicate(true)
	if not profile.save(): announce(profile.error,3)

func _input(event):
	if ui==null:return
	if event is InputEventJoypadMotion and event.axis in [JOY_AXIS_TRIGGER_LEFT,JOY_AXIS_TRIGGER_RIGHT]:
		var key=str(event.device)+":"+str(event.axis)
		if event.axis_value<.35:trigger_latch[key]=false
		elif event.axis_value>.65 and not trigger_latch.get(key,false):
			trigger_latch[key]=true
			handle("hz_prev" if event.axis==JOY_AXIS_TRIGGER_LEFT else "hz_next")
		return
	if not event.is_pressed() or event.is_echo(): return
	if event is InputEventJoypadMotion and event.axis in [JOY_AXIS_LEFT_X,JOY_AXIS_LEFT_Y]:return
	# Replies are picked with the face buttons in every mode; no mode reads typed text.
	if event is InputEventJoypadButton: gamepad_id=event.device
	if event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT:
		ui.click(event.position)
		return
	for a in ["hz_orders","hz_track","hz_skill","hz_menu","hz_a","hz_b","hz_x","hz_y","hz_lb","hz_rb","hz_prev","hz_next","hz_up","hz_down","hz_left","hz_right"]:
		if event.is_action_pressed(a):
			if mode=="world" and not brisa.active and a in ["hz_up","hz_down","hz_left","hz_right"]: return
			handle(a)
			get_viewport().set_input_as_handled()
			return

func handle(a: String):
	if focus_paused:
		focus_paused=false
		if voice:voice.stream_paused=false
		if music:music.stream_paused=false
		if ambience:ambience.stream_paused=false
		input_delay=.12
		return
	if input_delay>0: return
	if not recall_ui.is_empty():
		recall_input(a)
		return
	if mode=="guides":
		guide_input(a)
		return
	if mode=="relay":
		if relay.watching:
			if a=="hz_b":mode="title";selected=0;input_delay=.18
			elif a=="hz_a":relay.paused=not relay.paused
		else:relay.action(a)
		return
	if mode=="coast":coast.action(a);return
	if mode=="training":
		if training!=null:training.action(a)
		else:open_chapter(chapter_id)
		return
	if mode=="orders":
		if orders!=null:orders.action(a)
		else:close_overlay()
		return
	if mode=="director":
		if director!=null and director.active:director.action(a)
		else:close_overlay()
		return
	if a=="hz_orders":
		if mode in ["world","journal"] and orders!=null and job.is_empty():orders.open()
		return
	if mode=="family" and a=="hz_rb" and answer_call():return
	if mode=="chapter":chapter_input(a);return
	if mode=="chase":chase.action(a);return
	if mode=="farol":farol.action(a);return
	if mode=="voices":voices.action(a);return
	if mode=="radio":
		if a in ["hz_up","hz_down","hz_left","hz_right"]:input_delay=.09
		radio.action(a);return
	if mode=="echo":echoes.action(a);return
	if mode=="festival":festival.action(a);return
	if mode=="ending":ending.action(a);return
	if mode=="roof":return
	if mode=="plaza":
		plaza.action(a);return
	if mode=="duel":
		duel.action(a);return
	if mode=="world" and brisa.active:
		if a=="hz_menu":brisa.stop();open_settings()
		else:brisa.action(a)
		return
	if mode=="world" and hunt.input(a):return
	if a=="hz_lb" and brisa.available():
		brisa.begin();return
	if mode!="world" and a in ["hz_left","hz_right","hz_up","hz_down","hz_prev","hz_next"]: input_delay=.13
	if a=="hz_lb":
		if mode=="construct" and not journey.puzzle.get("help",false):return
		if mode=="world" and storm.on_trail() and storm.at(4):speak(storm.line())
		elif mode=="world" and not job.is_empty():orders_duo.replay()
		elif mode=="dialog" and dialog.get("opening",false):speak(dialog.line)
		elif not last_voice.is_empty(): speak(last_voice)
		return
	if a=="hz_menu":
		if mode in ["world","title"]: open_settings()
		elif mode=="settings": close_settings()
		elif mode=="construct": close_overlay()
		elif mode=="combat" and not combat.finished: pause_battle(not combat.get("paused",false))
		return
	match mode:
		"title":
			if a=="hz_y":relay.start(true)
			elif a=="hz_x":duel.begin(true)
			elif a=="hz_up" or a=="hz_down":selected=posmod(selected+(1 if a=="hz_down" else -1),3)
			elif a=="hz_a":
				if selected==0:
					close_overlay();motion_grace=.3
					# With the chapter route, a new game starts in the barrio with one goal: chapter 1.
					if profile.d.chapter==0 and not profile.d.air.intro and living.chapters.is_empty():chase.open(true)
					# The game closed in the middle of the ending: play it again from the start.
					elif profile.d.get("ending_pending",false)==true and ending.unlocked():ending.open()
				elif selected==1:open_settings()
				else:checkpoint();get_tree().quit()
		"map":
			if a in ["hz_b","hz_prev"]:close_overlay()
			elif a=="hz_a":
				if journey.offer_route():return
				route_on=true;close_overlay();refresh_route()
		"construct":journey.input(a)
		"family":family.input(a)
		"restart":
			if a=="hz_b":mode="settings";selected=8
			elif a in ["hz_up","hz_down"]:selected=1-selected
			elif a=="hz_a":
				if selected==0:mode="settings";selected=8
				else:restart_progress()
		"expedition":
			if a in ["hz_b","hz_next"]:close_overlay()
			elif a in ["hz_up","hz_down"]:
				var count=journey.routes.size() if journey.active().is_empty() else 3
				selected=posmod(selected+(1 if a=="hz_down" else -1),count)
			elif a=="hz_a":journey.menu_action(selected)
		"contracts":
			if a=="hz_b":close_overlay()
			elif a in ["hz_up","hz_down"]:selected=posmod(selected+(1 if a=="hz_down" else -1),3)
			elif a=="hz_a":living.contract_action(selected)
		"skills":
			if a=="hz_b":close_overlay()
			elif a in ["hz_up","hz_down"]:selected=posmod(selected+(1 if a=="hz_down" else -1),3)
			elif a=="hz_a":
				if not living.train(selected):announce("No hay puntos disponibles o nivel máximo.")
		"farm":
			if a=="hz_b":close_overlay()
			elif a in ["hz_up","hz_down"] and not living.menu.options.is_empty():selected=posmod(selected+(1 if a=="hz_down" else -1),living.menu.options.size())
			elif a=="hz_a":living.farm_action(selected)
		"world":
			if a=="hz_rb":burst(Input.get_vector("hz_left","hz_right","hz_up","hz_down"))
			elif a=="hz_a": interact()
			elif a=="hz_prev":mode="map";selected=0
			elif a=="hz_next":
				if not job.is_empty():orders_duo.switch_tray()
				elif storm.on_trail() and storm.at(4):storm.assist()
				elif not journey.active().is_empty():journey.open()
				else:living.open_contracts()
			elif a=="hz_x":
				if not job.is_empty():orders_duo.reveal();return
				if journey.offer_route():return
				route_on=not route_on;refresh_route()
				announce("Ruta visible   /   Route on" if route_on else "Ruta oculta   /   Route off",1.4)
			elif a=="hz_y":
				if not job.is_empty():
					orders_duo.reveal()
					if job.help and not job.get("full_help",false):job.full_help=true
					else:job.help=not job.help;job.full_help=job.help
					job.assisted=job.assisted or job.help;checkpoint()
				else:open_journal()
			elif a=="hz_b":
				if not room_id.is_empty():
					if not job.is_empty() and not job.get("tray",[]).is_empty():
						job.tray.pop_back();checkpoint();announce("Quitaste el último ingrediente",1.5)
					else: ask_leave()
				# Out in the barrio B is not a menu key (a "back" reflex after leaving a room);
				# Ajustes stays on Start.
		"dialog":
			if family.oral_input(a):return
			if a=="hz_x" and dialog.get("opening",false):
				speak(str(dialog.choices[selected]))
			elif a=="hz_x" and dialog.get("listen",false):
				dialog.listen=false;dialog.transcript=true
			elif a=="hz_up": selected=posmod(selected-1,dialog.choices.size())
			elif a=="hz_down": selected=posmod(selected+1,dialog.choices.size())
			elif a=="hz_y":
				if dialog.get("opening",false):
					dialog.help=not dialog.help;dialog.full_help=dialog.help
				else:dialog.help=true;dialog.full_help=true;dialog.listen=false
				if dialog.has("contract_reminder") and not profile.d.contract.is_empty():profile.d.contract.assisted=true;checkpoint()
			elif a=="hz_a": choose_dialog(selected)
			elif a=="hz_b": close_overlay()
		"journal":
			if a=="hz_prev":
				if orders!=null:orders.open()
				else:chase.open()
			elif a=="hz_next":farol.begin(true)
			elif a=="hz_x" and ending.unlocked():ending.open("journal")
			elif a=="hz_x" and profile.d.chapter==9:festival.open()
			elif a in ["hz_b","hz_y"]: close_overlay()
			elif a=="hz_a":
				match selected:
					0:
						if journey.offer_route():return
						close_overlay();route_on=true;refresh_route()
					1: open_shop()
					2: start_care()
					3: open_review()
					4:mode="skills";selected=0
					5:living.open_contracts()
					6:mode="map";selected=0
					7:open_settings()
					8:journey.open()
					9:journey.open_practice()
					10:family.open()
					11:
						if orders!=null:orders.open()
					12:open_guides()
			elif a=="hz_down": selected=posmod(selected+1,JOURNAL_ROWS)
			elif a=="hz_up": selected=posmod(selected-1,JOURNAL_ROWS)
			elif a in ["hz_left","hz_right"]:selected=mini(selected+7,12) if selected<7 else selected-7
		"shop": shop_input(a)
		"chest":
			if a in ["hz_a","hz_b"]:
				if chest_elapsed<.4:chest_elapsed=.4
				else:close_overlay()
		"combat": battle_input(a)
		"care":
			if a=="hz_b": close_overlay()
			elif a=="hz_up": selected=posmod(selected-1,3)
			elif a=="hz_down": selected=posmod(selected+1,3)
			elif a=="hz_y": care.help=true;care.full_help=true
			elif a=="hz_a": care_answer(selected)
		"review":
			if a=="hz_b": close_overlay()
			elif a=="hz_up": selected=posmod(selected-1,3)
			elif a=="hz_down": selected=posmod(selected+1,3)
			elif a=="hz_y": review.help=true;review.full_help=true;review.listen_only=false
			elif a=="hz_a": review_answer(selected)
		"settings":
			if a=="hz_up": selected=posmod(selected-1,10)
			elif a=="hz_down": selected=posmod(selected+1,10)
			elif a=="hz_b": close_settings()
			elif a=="hz_a": setting(selected)
		"fish":
			if a=="hz_b": close_overlay()
			elif a=="hz_a": fish_cast()

func close_overlay():
	mode="world";selected=0;dialog={};dialog_callback=Callable();recall_ui={};input_delay=.12;motion_grace=.18
	if ui: ui.queue_redraw()

func announce(text: String,seconds: float=2.5,detail: String=""):
	toast_text=text;toast_timer=seconds;toast_mode=mode
	if journey!=null:journey.finished_message=detail

func reward(cash: int,xp: int):
	profile.d.cash+=cash;profile.d.xp+=xp
	announce("+%d pesos   +%d EXP"%[cash,xp],2.5)
	sound("cash")
	pulse(.25,.4,.08)

func progress(cash=0,xp=0):
	profile.d.chapter=mini(9,profile.d.chapter+1)
	coast.notice=8
	if cash>0 or xp>0: reward(cash,xp)
	checkpoint();refresh_route()

func open_dialog(id: String,line: String,en: String,choices: Array,correct: int,cb: Callable,key: String=""):
	mode="dialog";selected=0
	var opts=choices.duplicate();var answer=correct
	if correct>=0 and correct<opts.size() and opts.size()>1:
		var wanted=opts[correct];opts.shuffle();answer=opts.find(wanted)
	var aid=profile.d.english or (profile.memory.scaffold(profile.d,key) if answer>=0 else profile.d.immersion)
	dialog={"who":id,"line":line,"en":en,"choices":opts,"correct":answer,"key":key,"help":aid,"full_help":profile.d.english,"wrong":false,"ticket":profile.memory.begin(profile.d) if answer>=0 else ""}
	if answer<0 and not key.is_empty():profile.memory.expose(profile.d,key,"dialogue")
	if storm.active() and key in ["witness_rivera","witness_bell","padre"]:
		dialog.think=true
	dialog_callback=cb;input_delay=.1
	speak(line)

func choose_dialog(index: int):
	if mode!="dialog" or index<0 or index>=dialog.choices.size(): return
	if dialog.get("think",false) or dialog.has("follow"):return
	if dialog.correct>=0 and index!=dialog.correct:
		if not dialog.key.is_empty():profile.remember(dialog.key,false,dialog.help,"home" if dialog.key=="cocinar" else "dialogue",dialog.ticket,dialog.choices.size(),{"line":dialog.line,"line_en":dialog.en,"picked":str(dialog.choices[index]),"intended":str(dialog.choices[dialog.correct]),"who":dialog.who})
		dialog.wrong=true
		announce(memory_feedback(dialog.key,"Casi. Escucha otra vez."),2.5);sound("no");pulse(.12,0,.06);checkpoint()
		return
	var invitation=dialog.get("key","")=="invite" and dialog.who=="boone"
	var ending=dialog.get("key","")=="finale" and dialog.who=="boone"
	var cb=dialog_callback
	if dialog.get("opening",false):speak(str(dialog.choices[index]))
	var contract_offer=dialog.get("contract_offer","")
	last_answer_clean=not dialog.help and not dialog.wrong and not dialog.get("transcript",false)
	var role_menu=dialog.get("role_menu","");var who=dialog.who;var reminder=dialog.get("contract_reminder",false)
	if not contract_offer.is_empty() and index==0:living.accept_quest(contract_offer,dialog.help)
	if not dialog.key.is_empty() and dialog.correct>=0:profile.remember(dialog.key,true,not last_answer_clean,"home" if dialog.key=="cocinar" else "dialogue",dialog.ticket,dialog.choices.size())
	close_overlay();sound("ok");pulse(.13,.35,.06)
	if invitation:
		storm.invite(index)
		if storm.at(1) and (profile.d.immersion or profile.d.english):farol.begin()
	elif ending:festival.choose(index)
	elif cb.is_valid():cb.call()
	if (not contract_offer.is_empty() or reminder) and index==1:living.greet(who)
	elif not role_menu.is_empty():
		if index==1:living.greet(who)
		elif index==0:
			match role_menu:
				"cafe":start_cafe(false)
				"market":start_market(false)
				"battle":start_battle(false)
				"kennel":open_shop(1)
				"heal":
					profile.d.hp=max_health();announce("¡Que te mejores!")
					if training!=null and training.has_method("refill"):training.refill()
					# Dra. Valencia's care is the Clinic: the wounded lines and the notebook.
					if orders!=null:orders.open_clinic()
	checkpoint()

func role_dialog(id:String,line:String,en:String,service:String,key:String):
	open_dialog(id,line,en,[service,"Conversar","Hasta luego."],-1,Callable())
	dialog.role_menu=key
func talk(id: String):
	if not job.is_empty() and id in ["marsh","vega"]:
		orders_duo.replay();announce("Reúne los pedidos y vuelve al mostrador.")
		return
	# A green "i" over a neighbour: El Director has a short lesson on a line you missed.
	if open_lesson(id):return
	var ch=profile.d.chapter
	# The opening scene points at chapter 1 (src/living.gd); the old lantern invitation is retired.
	if id=="boone" and ch==0 and living.opening_due():
		living.opening_scene()
	elif (id=="marsh" and storm.at(1)) or (id=="vega" and storm.at(4)):
		announce(storm.tip(),4)
	elif id=="marsh" and ch>=1:
		if ch>=2 and int(profile.d.daily.get("cafe",0))==profile.d.day:
			living.greet(id)
		elif ch>=2:role_dialog(id,"Si me ayuda detrás del mostrador, le guardo algo recién hecho.","If you help me behind the counter, I'll save you something fresh.","Preparar pedidos","cafe")
		else:
			open_dialog(id,"¡A la orden, mijo! Hoy tengo la cafetería llena y dos manos no me alcanzan.","At your service, dear! The café is full today and two hands aren't enough.",["Yo le ayudo. ¿Qué quieren los clientes?","Entonces vuelvo cuando haya clientes.","Qué bueno que hoy no hay trabajo."],0,func():start_cafe(ch==1),"cafe_offer")
	elif id=="vet" and ch==2 and not storm.at(2):
		open_dialog(id,"Encontré una cuerda rota. El farol cayó cerca de la plaza, entre la cafetería y la Casa de la Cultura. ¿Lo buscas?","I found a broken rope. The lantern fell near the square, between the café and the Casa de la Cultura. Will you look for it?",["Voy a buscar el farol.","Voy a buscar la cuerda en el taller.","Voy a comprar un farol nuevo."],0,func():progress(12,15),"lantern_clue")
	elif id=="vega" and ch>=4:
		if ch>=5 and int(profile.d.daily.get("market",0))==profile.d.day:
			living.greet(id)
		elif ch>=5:role_dialog(id,"Hoy conseguí unas ofertas buenísimas en el mercado.","I got some great deals at the market today.","Preparar encargo","market")
		else:
			open_dialog(id,"¿Qué buscas en el mercado hoy?","What are you looking for at the market today?",["Papel, cuerda y una vela para el farol.","Pan, queso y un tinto para llevar.","Nada, solo vine a saludar."],0,func():start_market(ch==4),"market_offer")
	elif storm.at(5) and id=="bell" and id not in profile.d.clues:voices.start(id)
	elif ch==5 and id in ["rivera","bell"]:
		if profile.d.clues.has(id):
			living.greet(id)
			return
		var lines={"rivera":["El viento estaba fuerte. Encontré una vela apagada detrás de la iglesia. Camilo estaba ayudando a recoger las mesas.","The wind was strong. I found an unlit candle behind the church. Camilo was helping put away the tables.",["Había mucho viento y Camilo estaba ayudando.","No había viento y Camilo estaba dormido.","Camilo apagó la vela detrás de la iglesia."]],"bell":["Camilo vino a traerme pan antes de que se cayera el farol. No creo que haya sido él. Vi las ramas moverse muchísimo.","Camilo came to bring me bread before the lantern fell. I don't think it was him. I saw the branches moving a lot.",["Camilo no fue. El viento movía las ramas.","Camilo tumbó el farol con una rama.","Camilo llegó después de que cayó el farol."]]}
		var l=lines[id]
		open_dialog(id,l[0],l[1],l[2],0,func():
			if not profile.d.clues.has(id):
				profile.d.clues.append(id);reward(8,10)
				if profile.d.clues.size()>=3:progress(12,20)
			,"witness_"+id)
	elif id=="ruiz" and storm.guard_needed():
		announce("Habla con el Vigía del Huerto o la Sombra del Sendero.",4)
	elif id=="ruiz" and storm.at(6):voices.start(id)
	elif id=="ruiz" and ch==6:
		open_dialog(id,"Ya escuchamos a todos. A veces acusamos a alguien antes de escuchar. ¿Qué cree usted que pasó con el farol?","We have heard everyone. Sometimes we accuse someone before listening. What do you think happened to the lantern?",["El viento rompió la cuerda. Camilo estaba ayudando.","Camilo soltó los nudos de la cuerda.","Alguien se llevó el farol para su casa."],0,func():progress(15,20),"padre")
	elif id=="rivera" and (ch==7 or ch>=9):
		if ch>=9 and int(profile.d.daily.get("battle",0))==profile.d.day:
			living.greet(id)
		elif ch>=9:role_dialog(id,"¿Qué más, mi llave? Hoy el monte está alborotado; esos bichos no dejan trabajar.","What's up, my friend? The hills are restless today; those critters won't let anyone work.","Practicar combate","battle")
		else:
			open_dialog(id,"¿Qué más, mi llave? Hoy el monte está alborotado; esos bichos no dejan trabajar.","What's up, my friend? The hills are restless today; those critters won't let anyone work.",["Vamos juntos. Yo te acompaño.","Qué bueno que el monte está tranquilo.","Entonces hoy vamos a la playa."],0,func():start_battle(ch==7),"guardian")
	elif id=="boone" and ch==8:
		if profile.d.relay.is_empty():voices.start(id)
		else:relay.start()
	elif id=="kennel":
		role_dialog(id,"¡Hola! Estos animalitos necesitan un compañero y tú tienes cara de buena gente.","Hi! These little animals need a companion, and you look like a good person.","Ver compañeros","kennel")
	elif id=="hayes":
		role_dialog(id,"Cuídese mucho. Tome bastante agua con este calor.","Take good care of yourself. Drink plenty of water in this heat.","Descansar / curar","heal")
	else:
		if not living.talk(id):living.greet(id)

func near_point(p: Vector2,range_dist: float=1.65) -> bool:
	return pos.distance_to(p)<=range_dist

func nearest() -> Dictionary:
	var candidates=[]
	if room_id.is_empty():
		if storm.slot()>=0:return {"kind":"wind","id":"wind","name":"Buscar rastros","p":pos}
		if journey!=null and journey.searching() and pos.round()-journey.origin() in journey.SIDES:
			return {"kind":"search","id":journey.step().site,"name":"Buscar aquí","p":pos}
		if city.slot()>=0:return {"kind":"ember","id":"ash","name":"Seguir las chispas","p":pos}
		for n in npcs:
			candidates.append({"kind":"npc","id":n.id,"name":n.n,"p":Vector2(n.x,n.y)})
		for b in builds:
			if content.rooms.has(b.id) or b.id in ["fin","spire"]:
				var label=str(b.n)
				var cid=str(living.chapter_at.get(b.id,""))
				if not cid.is_empty():
					label="%d · %s"%[living.chapter_number(cid),b.n]+("" if living.chapter_open(cid) else " · Cerrado")
				candidates.append({"kind":"enter","id":b.id,"name":label,"p":Vector2(b.dx,b.dy)})
		if profile.d.chapter>=9:
			for f in daily_spots:
				if not profile.d.daily.get("hunt_found",[]).has(f.id):
					candidates.append({"kind":"lantern","id":f.id,"name":"Farol del barrio","p":Vector2(f.p)})
		candidates.append_array(living.world_candidates())
		for chest in content.world.CHESTS:
			if not profile.d.chests.has(str(chest.id)):
				candidates.append({"kind":"chest","id":str(chest.id),"name":"Cofre","p":Vector2(chest.x,chest.y)})
	else:
		for a in room_data.actors:
			var n=npcs.filter(func(v):return v.id==a.id)
			candidates.append({"kind":"npc","id":a.id,"name":n[0].n if not n.is_empty() else str(a.id),"p":Vector2(a.x,a.y)})
		for o in room_data.objects:
			if o.get("type","")=="chest" or not str(o.get("action","")).is_empty():
				var q=Vector2(clampf(pos.x,float(o.x),float(o.x)+float(o.get("w",1))-1),clampf(pos.y,float(o.y),float(o.y)+float(o.get("h",1))-1))
				if o.get("type","")=="chest":
					candidates.append({"kind":"chest","id":"room_"+room_id,"name":"Cofre abierto" if profile.d.chests.has("room_"+room_id) else "Abrir cofre","p":q})
				else:candidates.append({"kind":"object","id":o.action,"name":o.name,"p":q})
	var best={}
	var dist=1.7
	for cand in candidates:
		var dd=pos.distance_to(cand.p)
		if dd<dist:
			best=cand;dist=dd
	# Keep the witness in reach beside a shortcut. The roof remains accessible from its other side.
	if best.get("kind","")=="roof" and storm.on_trail() and profile.d.chapter in [5,7]:
		var who="rivera"
		if profile.d.chapter==5 and who in profile.d.clues:who="bell"
		if profile.d.chapter==7 or not who in profile.d.clues:
			for cand in candidates:
				if cand.kind=="npc" and cand.id==who and pos.distance_to(cand.p)<1.7:return cand
	return best

func interact():
	if mode!="world": return
	var n=nearest()
	if n.is_empty():
		var aid=profile.d.english or profile.d.immersion
		if not campaign_door().is_empty():
			var es="Acércate al círculo dorado." if route_on else "Acércate al círculo dorado. X muestra la ruta."
			var en="Walk to the gold door marker." if route_on else "Walk to the gold door marker. X shows the route."
			announce(es,2.6,en if aid else "")
		else:
			announce("Acércate a una persona o a un lugar.",2.6,"Move closer to a person or place." if aid else "")
		return
	match n.kind:
		"ember":city.investigate()
		"wind":storm.search()
		"echo":echoes.enter(int(n.id))
		"plaza":plaza.begin()
		"roof":plaza.leap(int(n.id))
		"npc": talk(n.id)
		"gate":announce("Esta región se abre al avanzar la historia.",2.8)
		"search":journey.search()
		"site":
			living.discover(n.id)
			journey.visit(n.id)
		"encounter":start_battle(false,n.id)
		"trial":start_battle(false,n.id,true)
		"enter":
			var cid=str(living.chapter_at.get(n.id,""))
			# In story chapter seven La Torre still holds the guardian fight.
			if n.id=="spire" and profile.d.chapter==7: start_battle(true)
			elif not cid.is_empty(): enter_chapter(n.id,cid)
			elif n.id=="spire": chase.open_tower()
			elif n.id=="fin": announce("La Plaza · Noche de los Faroles",2)
			else: enter_room(n.id)
		"lantern":
			if n.id=="story" and profile.d.chapter==3 and not storm.at(3):profile.memory.expose(profile.d,"story_farol","exploration");progress(22,20)
			elif profile.d.chapter>=9:
				var found=profile.d.daily.get("hunt_found",[])
				if not found.has(n.id):
					found.append(n.id);profile.d.daily.hunt_found=found;reward(8,5)
					if found.size()==daily_spots.size():reward(18,15)
					checkpoint()
		"chest":
			open_chest(str(n.id))
		"object": room_action(n.id)

func chest_key_at(p:Vector2)->String:
	if not room_id.is_empty():return "room_"+room_id
	for chest in content.world.CHESTS:
		if Vector2(chest.x,chest.y).distance_to(p)<.75:return str(chest.id)
	return ""

func open_chest(id:String):
	if id.is_empty():return
	if profile.d.chests.has(id):
		announce("Este cofre ya está abierto.");return
	var loot_names={"notas":"Notas del barrio","almuerzo":"Recuerdo del almuerzo","hook":"Recuerdo del muelle","amigo":"Recuerdo de amistad","coffee":"Café del barrio","red":"Recuerdo de la red"}
	var title="Recuerdo del barrio"
	var cash=18
	var xp=10
	for chest in content.world.CHESTS:
		if str(chest.id)==id:
			var loot=chest.get("loot",[])
			if loot.size()>0:title=loot_names.get(str(loot[0]),"Recuerdo del barrio")
			cash=12+int(loot[1] if loot.size()>1 else 1)*3
			xp=6
			break
	profile.d.chests.append(id)
	reward(cash,xp)
	chest_result={"id":id,"title":title,"cash":cash,"xp":xp}
	chest_elapsed=0
	mode="chest"
	checkpoint()

func target_location() -> Vector2:
	if not room_id.is_empty():
		return Vector2(-999,-999)
	if not profile.d.contract.is_empty():return living.route_goal()
	if journey!=null and not journey.active().is_empty():return journey.goal()
	# One story, one objective: the Órdenes board's «Sigue» move (src/living.gd board_target).
	return living.board_target()

# Use the same building/door as the active board move, never a chapter roof.
# Contract and expedition targets retain their own markers.
func campaign_door() -> Dictionary:
	if not room_id.is_empty() or not profile.d.contract.is_empty():return {}
	if journey!=null and not journey.active().is_empty():return {}
	var move=living.sigue()
	if move.is_empty():return {}
	for b in builds:
		if str(b.id)==str(move.get("building","")):return b
	return {}

func campaign_door_ready(door:Dictionary) -> bool:
	return not door.is_empty() and context.get("kind","")=="enter" and context.get("id","")==door.id

func npc_position(id: String) -> Vector2:
	for n in npcs:
		if n.id==id:return Vector2(n.x,n.y)
	return Vector2(-999,-999)

func objective() -> String:
	if not job.is_empty():
		return "Prepara el pedido" if job.kind=="cafe" else "Reúne los materiales"
	if journey!=null and not journey.active().is_empty():return str(journey.active().name)+" · "+str(int(profile.d.expedition.step)+1)+"/3"
	if not profile.d.contract.is_empty():return str(living.active_quest().get("title","Encargo"))+(" · Regresa" if profile.d.contract.get("found",false) else " · Busca")
	return living.board_objective()

func objective_en() -> String:
	if not job.is_empty():return "Prepare the order" if job.kind=="cafe" else "Gather the supplies"
	if journey!=null and not journey.active().is_empty():return "Expedition · read the clue (RT)"
	if not profile.d.contract.is_empty():return "Return to your neighbor" if profile.d.contract.get("found",false) else "Find the item using your journal"
	return living.board_objective(true)

func pathfind(start: Vector2i,dest: Vector2i, room: String="", exact:bool=false) -> Array:
	var queue=[start]
	var prev={start:start}
	var head=0
	var goal=Vector2i(-999,-999)
	while head<queue.size() and head<7000:
		var at: Vector2i=queue[head];head+=1
		if at==dest or (not exact and abs(at.x-dest.x)+abs(at.y-dest.y)<=1):
			goal=at;break
		for d in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]:
			var p=at+d
			if not prev.has(p) and not blocked(p,room):
				prev[p]=at;queue.append(p)
	if goal.x==-999:return []
	var out=[]
	while goal!=start:
		out.push_front(goal);goal=prev[goal]
	return out

func update_route():
	if not route_on or not room_id.is_empty():return
	if target_location()!=route_target:refresh_route()
	# Neighbors can walk into the route, and a player can stop mid-detour.
	# Replot even when the stick is released; hide stale directions until then.
	if not route.is_empty() and blocked(route[0],""):
		route=[];route_dirty=true
	if route_dirty and route_wait<=0:refresh_route();route_wait=.35

func refresh_route():
	route_dirty=false
	route_cell=Vector2i(pos.round())
	route_target=Vector2(-999,-999)
	if not route_on or not room_id.is_empty():route=[];return
	var target=target_location()
	route_target=target
	if target.x==-999:route=[];return
	var start=Vector2i(pos.round())
	var dest=Vector2i(target)
	# Reach the actual door tile where possible: an adjacent lantern or NPC
	# should not be the endpoint of the main campaign's breadcrumbs.
	if not campaign_door().is_empty() and not blocked(dest):
		route=pathfind(start,dest,"",true)
		if start==dest or not route.is_empty():return
	route=pathfind(start,dest)

func enter_room(id: String,task=false):
	burst_left=0
	if not content.rooms.has(id):return
	if room_id.is_empty():return_pos=pos
	room_id=id;room_data=content.rooms[id].duplicate(true)
	if task and id in ["orderly","bx"]:room_data=work_room(id)
	if id=="casa_hogar":
		add_furniture()
	pos=Vector2(room_data.spawn.x,room_data.spawn.y)
	if blocked(Vector2i(pos.round())):
		for y in range(int(room_data.h)):
			for x in range(int(room_data.w)):
				if not blocked(Vector2i(x,y)):
					pos=Vector2(x,y);break
			if not blocked(Vector2i(pos.round())):break
	pet_pos=pos+Vector2(-1,0)
	if blocked(Vector2i(pet_pos.round())):pet_pos=pos
	view.rebuild();route=[];mode="world";checkpoint();context=nearest()

func ask_leave():
	# Leaving drops the current order, so it takes a second press.
	if job.is_empty() or leave_ask>0:
		leave_ask=0;leave_room();return
	leave_ask=3.0;announce("¿Salir? El pedido queda para otro rato. Pulsa otra vez para salir.",3)

func leave_room():
	if room_id.is_empty():return
	orders_duo.listening=false
	if training!=null and training.has_method("refill"):training.refill()
	room_id="";room_data={};job={};profile.d.activity={}
	pos=return_pos
	if blocked(Vector2i(pos.round()),""):pos=Vector2(17,21)
	pet_pos=pos+Vector2(0,1)
	mode="world";view.rebuild();checkpoint();refresh_route()

func work_room(id: String) -> Dictionary:
	var r=content.rooms[id].duplicate(true)
	r.actors=[]
	r.objects=[{"type":"counter","x":2,"y":0,"w":5,"h":1,"name":"Servir pedido" if id=="orderly" else "Pagar materiales","action":"deliver"},{"type":"door","x":9,"y":7,"name":"Salir","action":"exit","pass":true},{"type":"rug","x":3,"y":3,"w":4,"h":2,"pass":true,"name":"","action":""}]
	var goods=["tinto","leche","azucar","arepa","agua","pan"] if id=="orderly" else ["papel","cuerda","vela"]
	var slots=[Vector2i(1,2),Vector2i(1,4),Vector2i(1,6),Vector2i(8,1),Vector2i(8,3),Vector2i(8,5)]
	for i in range(goods.size()):
		var key=goods[i];var p=slots[i]
		r.objects.append({"type":"barrel" if key=="agua" else "table","x":p.x,"y":p.y,"w":1,"h":1,"name":GOODS[key],"action":"pick:"+key})
	r.actors=[{"id":"marsh" if id=="orderly" else "vega","x":4,"y":1}]
	r.spawn={"x":7,"y":6}
	return r

func add_furniture():
	var options={"rug":{"type":"rug","x":3,"y":4,"w":3,"h":2,"pass":true,"action":"","name":"Tapete"},"library":{"type":"shelf","x":0,"y":2,"name":"Libros","action":"legacy"},"garden":{"type":"plant","x":9,"y":1,"name":"Cosecha","action":"harvest"},"kitchen":{"type":"shelf","x":5,"y":0,"name":"Cocina equipada","action":""},"suite":{"type":"lamp","x":8,"y":5,"name":"Lámpara","action":""},"readinglamp":{"type":"lamp","x":1,"y":5,"name":"Lámpara de lectura","action":""},"herbbed":{"type":"plant","x":1,"y":1,"name":"Hierbas","action":"harvest"},"workbench":{"type":"desk","x":7,"y":1,"name":"Banco de trabajo","action":""}}
	for key in options:
		if profile.d.owned.has(key):
			var o=options[key]
			room_data.objects=room_data.objects.filter(func(v):return not(v.type==o.type and v.x==o.x and v.y==o.y))
			room_data.objects.append(o)
	var decor=content.items.get(profile.d.get("decor",""),{})
	if not decor.is_empty():
		room_data.objects.append({"type":"collectible","art":str(decor.illustration),"x":5,"y":2,"w":1,"h":1,"pass":true,"action":"","name":str(decor.es)})

func room_action(action: String):
	if action.begins_with("plot:"):
		living.plot_action(int(action.substr(5)));return
	if action=="farm_sell":living.sell();return
	if action=="farm_cook":living.cook();return
	if action.begins_with("pick:"):
		if job.is_empty():return
		leave_ask=0
		if job.tray.size()<6:
			job.tray.append(action.substr(5));sound("ok");pulse(.11,.15,.03);checkpoint()
			announce("+"+GOODS[action.substr(5)],1)
		return
	# The Clinic's counter is the Clinic screen.
	if room_id=="clinic" and action in ["legacy","rest"] and orders!=null:
		orders.open_clinic();return
	match action:
		"deliver": deliver()
		"exit": ask_leave()
		"cafe": start_cafe(profile.d.chapter==1) if profile.d.chapter>=1 else announce("Habla con Emily primero.")
		"market": start_market(profile.d.chapter==4) if profile.d.chapter>=4 else announce("Camilo te espera más adelante.")
		"comercio","pantry","decor","collection": open_shop(3 if action=="decor" else 0)
		"rest": rest()
		"fish": open_fish()
		"cook": cook()
		"harvest":
			if int(profile.d.daily.get("harvest",0))==profile.d.day:announce("Vuelve mañana.")
			else:profile.d.daily.harvest=profile.d.day;reward(12,5);checkpoint()
		"treasure":
			var key="room_"+room_id
			open_chest(key)
		"chapter":
			var cid=str(living.chapter_at.get(room_id,""))
			if cid.is_empty():announce("Aquí no hay lección.")
			else:open_chapter(cid)
		"clue","bell","book","map","legacy": open_review()
		_: open_review()

func order_pool(kind:String)->Array:
	return profile.memory.data.market if kind=="market" else content.campaign.ORDERS
func choose_order(kind:String,excluded:Array=[])->int:
	var pool=order_pool(kind);var keys=[]
	for i in range(pool.size()):
		if not i in excluded:keys.append("order_"+pool[i].id)
	if keys.is_empty():return 0
	var ranked=profile.memory.rank(profile.d,keys)
	for i in range(pool.size()):
		if "order_"+pool[i].id==ranked[0]:return i
	return 0
func initial_orders(kind:String,count:int,story:bool)->Array:
	var order_ids=[]
	if story:order_ids.append(0)
	while order_ids.size()<count:order_ids.append(choose_order(kind,order_ids))
	return order_ids
func prepare_job_prompt():
	orders_duo.listening=false
	var key="order_"+current_order().id
	job.help=profile.memory.scaffold(profile.d,key)
	job.full_help=profile.d.english;job.assisted=job.help;job.wrong=false
	job.ticket=profile.memory.begin(profile.d)
func start_cafe(story: bool):
	if storm.active():story=false
	if not story and (profile.d.chapter<2 or int(profile.d.daily.get("cafe",0))==profile.d.day):
		announce("Vuelve cuando haya otro encargo.");return
	job={"kind":"cafe","story":story,"index":0,"orders":initial_orders("cafe",3 if story else 2,story),"tray":[],"help":profile.d.english,"assisted":profile.d.english,"wrong":false,"cash":0,"ticket":profile.memory.begin(profile.d)}
	prepare_job_prompt();enter_room("orderly",true);checkpoint();speak(current_order().line)
func start_market(story: bool):
	if storm.active():story=false
	if not story and (profile.d.chapter<5 or int(profile.d.daily.get("market",0))==profile.d.day):announce("No hay encargo del mercado.");return
	job={"kind":"market","story":story,"index":0,"orders":initial_orders("market",2,story),"tray":[],"help":profile.d.english,"assisted":profile.d.english,"wrong":false,"cash":0,"ticket":profile.memory.begin(profile.d)}
	prepare_job_prompt();enter_room("bx",true);checkpoint();speak(current_order().line)
func current_order() -> Dictionary:
	if job.is_empty():return {}
	return order_pool(job.kind)[int(job.orders[int(job.index)])]
func memory_feedback(key:String,fallback:String)->String:
	var id=profile.memory.concept(key)
	if id.is_empty():return fallback
	return "Pista · "+profile.memory.label(id)+" = "+profile.memory.meaning(id)
func deliver():
	if job.is_empty():return
	leave_ask=0
	if orders_duo.paired():orders_duo.deliver();return
	var order=current_order()
	var given=job.tray.duplicate();given.sort()
	var expected=order.items.duplicate();expected.sort()
	var ok=given==expected
	var key="order_"+str(order.get("id","market"))
	if str(job.get("ticket","")).is_empty():job.ticket=profile.memory.begin(profile.d)
	if not job.has("assisted"):job.assisted=job.help
	if not ok:
		profile.remember(key,false,job.help or job.assisted,job.kind,job.ticket);job.wrong=true
		job.tray=[];sound("no");announce(memory_feedback(key,"Casi. Revisa el pedido."),3)
		checkpoint();speak(order.line);return
	profile.remember(key,true,job.help or job.assisted or job.wrong,job.kind,job.ticket)
	finish_orders(1,0)

func finish_orders(count:int,bonus:int):
	var extra="  ·  Propina +$%d"%bonus if bonus>0 else ""
	job.cash+=count*(10+int(profile.bonus("tip")) if job.kind=="cafe" else 13)+bonus
	job.index+=count;job.tray=[];job.help=profile.d.english;job.assisted=profile.d.english;job.wrong=false
	if job.index>=job.orders.size():
		var story=job.story
		var kind=job.kind
		var money=int(job.cash)+int(profile.bonus("job"))
		if not story:profile.d.daily[kind]=profile.d.day
		job={};profile.d.activity={}
		if story:progress(money,25)
		else:reward(money,20)
		leave_room()
		announce("Total $%d  ·  Incluye $%d de propina"%[money,bonus] if bonus>0 else "¡Excelente trabajo! +%d pesos"%money,3)
		return
	else:
		# Re-select the next physical order at the moment it is needed. The
		# learner's last result is already in memory. Never repeat the exact
		# order within the job, even if its concept is due.
		var completed=job.orders.slice(0,int(job.index))
		job.orders[int(job.index)]=choose_order(job.kind,completed)
		prepare_job_prompt()
		checkpoint();sound("ok");announce("¡Perfecto! El siguiente pedido."+extra,2)
		speak(current_order().line)

func max_health() -> int: return 24+int(profile.bonus("hp"))+int(profile.d.meal)

func start_battle(story: bool,encounter: String="",trial:bool=false,rival=false):
	var spec=living.encounter_index.get(encounter,{})
	if rival:
		if not city.available() or story or trial or encounter!="" or city.slot()!=city.side():return
		var rank=mini(profile.d.rival_wins,4)
		spec={"name":"La Mantarraya","art":"g2","damage":6,"hp":44+rank*4,"respect":9+rank,"pattern":["feint","sweep","open","guard","charge","open"]}
		if profile.d.rival_method=="peace":spec.respect+=2
		if profile.d.rival_method=="victory":spec.hp+=8
	elif not encounter.is_empty():
		if spec.is_empty() or profile.d.chapter<int(spec.gate):announce("Este desafío no está disponible.");return
		if trial:
			if not profile.d.bosses.has(encounter) or int(profile.d.trial_days.get(encounter,0))>=profile.d.day:announce("El guardián descansa.");return
		elif profile.d.bosses.has(encounter):announce("Este desafío no está disponible.");return
	elif not story and (profile.d.chapter<9 or int(profile.d.daily.get("battle",0))==profile.d.day):
		announce("El guardián descansa.");return
	if not room_id.is_empty():leave_room()
	var hp=int(spec.get("hp",28 if story else 25+int(profile.d.day)%8))
	var trial_rank=mini(3,1+int(profile.d.trial_wins.get(encounter,0))/2) if trial else 0
	if trial:hp+=8+trial_rank*5
	combat={"story":story,"encounter":encounter,"trial":trial,"trial_rank":trial_rank,"discipline":0,"last_player_action":"","player_counts":{},"name":spec.get("name","El Guardián"),"art":spec.get("art","g3"),"enemy":hp,"max_enemy":hp,"hp":max_health(),"max_hp":max_health(),"energy":mini(4,1+int(profile.bonus("energy"))),"respect":0,"respect_goal":int(spec.get("respect",6))+2*trial_rank,"damage":int(spec.get("damage",5))+trial_rank,"pattern":spec.get("pattern",["charge","guard","open","charge","open","guard","open"]),"turn":0,"help":false,"paused":false,"message":"Lee la intención y responde.","intent":"charge","finished":false,"combo":0,"status":"","last_action":"","impact":0.0}
	combat.rival=rival
	city.tune(combat)
	mode="combat";selected=0;cooldown=.2;play_music("battle");battle_tell()
	if rival or (story and storm.at(7)) or (storm.active() and encounter in ["huerto","sendero"] and not trial):
		duel.begin(false)

func battle_tell():
	var pattern=combat.pattern
	var intent=str(pattern[int(combat.turn)%pattern.size()])
	var old=str(combat.get("intent",""))
	# Preserve every attack/parley opportunity and the encounter's allowed
	# actions. Only the defensive slots occasionally favor a due concept.
	if intent!="open" and int(combat.turn)>0 and int(combat.turn)%2==0:
		var alternatives=[]
		for v in pattern:
			if v!="open" and v!=old and not ("battle_"+v) in alternatives:alternatives.append("battle_"+v)
		var preferred=profile.memory.rank(profile.d,alternatives)
		if not preferred.is_empty() and profile.memory.priority(profile.d,preferred[0])>profile.memory.priority(profile.d,"battle_"+intent)+12:intent=str(preferred[0]).substr(7)
	if combat.get("trial",false) and intent!="open" and int(combat.turn)>1:
		var counts=combat.get("player_counts",{})
		var target= "guard" if int(counts.get("dodge",0))>int(counts.get("focus",0)) else "charge"
		if target in pattern and int(combat.turn)%3==1:intent=target
	combat.intent=intent
	var lines=profile.memory.data.battle_variants[intent]
	var seen=combat.get("variants",{})
	var ix=posmod(int(seen.get(intent,-1))+1,lines.size())
	seen[intent]=ix;combat.variants=seen;combat.line=lines[ix];combat.key="battle_"+intent+"_"+str(ix)
	combat.ticket=profile.memory.begin(profile.d);combat.help=profile.memory.scaffold(profile.d,combat.key);combat.full_help=profile.d.english
	speak(battle_line()[0])
func battle_line() -> Array:
	return combat.get("line",["Se prepara para embestir.","They prepare to charge."])

func pause_battle(on: bool):
	combat.paused=on;selected=0;cooldown=.15

func leave_battle():
	combat={};close_overlay();play_music("town");checkpoint()

func battle_input(a: String):
	if combat.get("paused",false):
		if a=="hz_b":pause_battle(false)
		elif a in ["hz_up","hz_down"]:selected=1-selected
		elif a=="hz_a":
			if selected==0:pause_battle(false)
			else:leave_battle()
		return
	if a=="hz_next" and combat.turn==0 and not combat.finished:
		duel.begin()
		return
	if a=="hz_prev": combat.help=true;combat.full_help=true;return
	if cooldown>0:return
	if combat.finished:
		if a in ["hz_a","hz_b"]:
			if combat.hp<=0 and a=="hz_a":start_battle(combat.story,combat.encounter,combat.get("trial",false),combat.get("rival",false))
			else:close_overlay();play_music("town")
		return
	var action={"hz_a":"strike","hz_b":"dodge","hz_x":"focus","hz_y":"parley"}.get(a,"")
	if action.is_empty():return
	battle_turn(action)

func combat_tip(intent):
	match intent:
		"guard":return "Escudo = shield. Use X to focus and heal while the guard is up."
		"feint":return "It’s a feint. Focus with X instead of trusting the first words."
		"open":return "Guard down. Talk with Y for respect or strike with A."
		"sweep":return "Por abajo = low. Dodge with B."
	return "Incoming blow. Dodge with B."

func battle_turn(action: String):
	if combat.finished:return
	var intent=combat.intent
	var counts=combat.player_counts
	counts[action]=int(counts.get(action,0))+1
	var good=(intent in ["charge","sweep"] and action=="dodge") or (intent in ["guard","feint"] and action=="focus") or (intent=="open" and action in ["strike","parley"])
	profile.remember(combat.get("key","battle_"+intent),good,combat.help,"combat",combat.get("ticket",""))
	combat.impact=.30;combat.last_action=action
	if good:
		combat.combo+=1
		combat.discipline+=1
		if combat.combo%3==0:sound("ok")
		match action:
			"dodge":combat.energy=mini(4,combat.energy+1);combat.status="Ágil";combat.message="¡Esquivaste! +1 energía"
			"focus":combat.energy=mini(4,combat.energy+2);combat.hp=mini(int(combat.max_hp),combat.hp+2);combat.status="Concentrado";combat.message="Respiras. +2 energía, +2 vida"
			"strike":
				if combat.get("rival",false):
					combat.landed=int(combat.get("landed",0))+1
					if profile.d.promise=="juntos":combat.hp=mini(combat.max_hp,combat.hp+2)
				var hit=4+combat.energy*2+int(profile.bonus("attack"))+(2 if combat.combo>=3 else 0)
				if combat.get("rival",false) and profile.d.promise=="valor" and combat.landed%3==0:hit+=5
				combat.enemy=maxi(0,combat.enemy-hit);combat.energy=0;combat.status="";combat.message="¡Buen golpe! −%d PV"%hit
			"parley":combat.respect+=2+int(profile.bonus("calm"));combat.status="Sereno";combat.message="El guardián te escucha."
		sound("ok" if action!="strike" else "hit");pulse(.33,.7,.12)
	else:
		combat.mistakes=int(combat.get("mistakes",0))+1
		combat.combo=0;combat.status="Vulnerable";combat.hp=maxi(0,combat.hp-combat.damage)
		combat.message="El guardián responde. −%d PV"%combat.damage
		announce("Last move   ·   "+combat_tip(intent),3.5)
		sound("hit");pulse(.65,.65,.17)
	combat.turn+=1;cooldown=.36 if not profile.d.reduce_motion else .15
	if combat.get("storm_turn",false) and combat.hp>0 and duel.gale.start():
		mode="duel";input_delay=.18;checkpoint();return
	finish_turn()

func finish_turn():
	if combat.hp<=0:
		city.evaluate(combat)
		combat.finished=true;combat.message="Respira e inténtalo de nuevo."
	elif combat.enemy<=0 or combat.respect>=combat.respect_goal:
		settle_victory()
	else:battle_tell()
	checkpoint()

func settle_victory():
	if combat.get("paid",false):return
	combat.paid=true
	city.evaluate(combat)
	combat.finished=true;profile.d.meal=0
	var outcome="peace" if combat.respect>=combat.respect_goal else "victory"
	combat.message="¡Ganaste su respeto!" if outcome=="peace" else "¡Victoria!"
	if combat.get("rival",false):
		if profile.d.rival_day==profile.d.day:return
		profile.d.rival_day=profile.d.day;profile.d.rival_wins+=1;profile.d.rival_method=outcome
		reward(45,50);checkpoint()
	elif combat.story:profile.d.outcome=outcome;progress(45,45)
	elif combat.get("trial",false):
		var id=combat.encounter
		profile.d.trial_days[id]=profile.d.day
		profile.d.trial_wins[id]=int(profile.d.trial_wins.get(id,0))+1
		var bonus=mini(18,int(combat.discipline)*2)
		reward(30+combat.trial_rank*10+bonus,25+combat.trial_rank*5);checkpoint()
	elif not combat.encounter.is_empty():
		var spec=living.encounter_index[combat.encounter]
		profile.d.bosses[combat.encounter]=outcome;refresh_route();reward(int(spec.cash)+int(profile.bonus("job")),int(spec.xp));checkpoint()
	else:profile.d.daily.battle=profile.d.day;reward(34+int(profile.bonus("job")),30);checkpoint()
	# Today's "win 2 fights" task counts barrio fights too.
	preload("res://src/escalera.gd").bump(profile.d,"wins",profile.memory.local_day(profile.memory.clock_now()))
	sound("win")

func guardian_memory()->String:
	return "Emily: Lo escuchaste. Ahora viene a la fiesta." if profile.d.outcome=="peace" else "Emily: Le ganaste. ¡Andrés sigue contando la pelea!"

func open_guides():
	mode="guides";guide_tab=0;guide_confirm=false;selected=0

func guide_kind()->String:return Guides.KINDS[guide_tab]

func guide_available()->Array:
	var a=["neighbors","shop"]
	if journey.routes.any(func(r):return journey.available(r)):a.append("explore")
	if journey.by_concept.values().any(func(q):return int(q.gate)<=int(profile.d.chapter)):a.append("practice")
	return a

func guide_activity_name(k:String)->String:
	return {"explore":"Expediciones","neighbors":"Encargos del barrio","practice":"Respuestas en contexto","shop":"Tienda"}.get(k,"Sin sugerencia")

func guide_launch(k:String):
	match k:
		"focus":guide_focus_launch()
		"review":open_review()
		"practice":journey.open_practice()
		"explore":journey.open()
		"neighbors":living.open_contracts()
		"shop":open_shop()

func guide_focus_launch():
	# Put the most useful available concept first, while retaining normal review
	# scheduling and the game's existing authored answer feedback.
	var d=profile.d.guides
	var best={};var best_score=0.0
	for row in d.spanish.recent:
		var key=str(row.key)
		var score=Guides.focus(d,key)
		if score<=0 or score<best_score:continue
		var card=living.cards.filter(func(c):return profile.memory.card_id(c.id)==key)
		if not card.is_empty():best={"type":"review","q":card[0]};best_score=score
		elif journey.by_concept.has(key) and int(journey.by_concept[key].gate)<=int(profile.d.chapter):
			best={"type":"practice","q":journey.by_concept[key]};best_score=score
	if best.is_empty():open_review();return
	if best.type=="practice":
		guide_activity("practice")
		journey.start_puzzle(best.q,"review",Callable());return
	var queue=[best.q]
	for c in living.review_queue():
		if c.id!=best.q.id and queue.size()<5:queue.append(c)
	mode="review";selected=0
	review={"index":0,"clean":0,"help":profile.d.english,"wrong":false,"queue":queue}
	review_question()

func guide_rows()->Array:
	if guide_tab==0:
		var rows=[{"label":"Repasar frases","action":"review"},{"label":"Practicar respuestas","action":"practice"}]
		if Guides.enabled(profile.d.guides,"spanish") and profile.d.guides.spanish.recent.any(func(r):return Guides.focus(profile.d.guides,str(r.key))>0):
			rows.push_front({"label":"Practicar una dificultad reciente","action":"focus"})
		return rows
	if guide_tab==1:
		var suggestion=Guides.suggest(profile.d.guides,guide_available())
		var rows=[{"label":"Abrir sugerencia · "+guide_activity_name(suggestion),"action":"suggest"}]
		for k in Guides.ACTIVITIES:
			var vote=int(profile.d.guides.fun.votes.get(k,0))
			rows.append({"label":guide_activity_name(k)+" · Preferencia %+d"%vote,"action":"vote_"+k})
		return rows
	return [{"label":"Repasar frases","action":"review"},{"label":"Practicar respuestas","action":"practice"},{"label":"Borrar datos de las guías","action":"clear"}]

func guide_reason()->String:
	var d=profile.d.guides
	if not Guides.enabled(d,guide_kind()):return "Guía en pausa. Puedes activarla con Y."
	if guide_tab==0:
		var best="";var weight=0.0
		for row in d.spanish.recent:
			var w=Guides.focus(d,str(row.key))
			if w>weight:weight=w;best=str(row.key)
		var label=profile.memory.label(best) if not best.is_empty() else ""
		return "Prácticas registradas · %d"%d.spanish.total+("  |  Repasar: "+label if not label.is_empty() else "  |  Sin dificultades recientes registradas")
	if guide_tab==1:return "Elige una actividad y marca más con A o menos con X. La sugerencia usa tus votos y las actividades que abres."
	var reason={"review":"Varias respuestas recientes necesitaron otro intento. Un repaso puede ayudarte.","practice":"Has usado varias pistas recientemente. Prueba recordar antes de mirar.","steady":"Tus respuestas recientes no indican una dificultad repetida.","observe":"Aún hay pocos datos para sugerir ayuda."}.get(Guides.advice(d),"Guía en pausa.")
	return str(reason)+"  ·  Sin ayuda: %d/%d"%[d.support.recent.count(2),d.support.recent.size()]

func guide_input(a:String):
	if guide_confirm:
		if a=="hz_a":
			Guides.clear(profile.d.guides);guide_confirm=false;checkpoint()
		elif a=="hz_b":guide_confirm=false
		return
	if a.begins_with("guide_tab_") and a.right(1) in ["0","1","2"]:
		guide_tab=int(a.right(1));selected=0;return
	if a in ["hz_left","hz_right"]:
		guide_tab=posmod(guide_tab+(1 if a=="hz_right" else -1),3);selected=0;input_delay=.12;return
	if a=="hz_b":mode="journal";selected=12;input_delay=.12;return
	if a=="hz_y":
		var k=guide_kind();profile.d.guides.enabled[k]=not Guides.enabled(profile.d.guides,k)
		checkpoint();return
	var rows=guide_rows()
	if a in ["hz_up","hz_down"]:
		selected=posmod(selected+(1 if a=="hz_down" else -1),rows.size());input_delay=.12;return
	if selected<0 or selected>=rows.size():return
	var action=str(rows[selected].action)
	if a=="hz_x" and guide_tab==1 and action.begins_with("vote_"):
		Guides.vote(profile.d.guides,action.substr(5),-1);checkpoint();return
	if a!="hz_a":return
	if action=="clear":guide_confirm=true
	elif action=="suggest":
		var k=Guides.suggest(profile.d.guides,guide_available())
		if not k.is_empty():guide_launch(k)
	elif action.begins_with("vote_"):
		Guides.vote(profile.d.guides,action.substr(5),1);checkpoint()
	else:guide_launch(action)

func guide_activity(k:String):
	Guides.activity(profile.d.guides,k)

func open_journal():
	mode="journal";selected=10 if family.only_call_left() else 0;input_delay=.09

func open_shop(cat=0):
	guide_activity("shop")
	mode="shop";category=clampi(cat,0,4);shop_focus=0;shop_filter=0;shop_detail=false;shop_confirm="";input_delay=.1

func shop_items() -> Array:
	return content.catalog.filter(func(i):
		if i.cat!=CAT[category]:return false
		if shop_detail:return true
		var owned=profile.d.owned.has(i.id)
		if shop_filter==1:return owned
		if shop_filter==2:return not owned and int(i.price)<=int(profile.d.cash)
		return true
	)

func open_shop_detail(index:int):
	var visible=shop_items()
	if index<0 or index>=visible.size():return
	var id=visible[index].id
	shop_detail=true
	shop_focus=shop_items().find_custom(func(i):return i.id==id)

func shop_action(item: Dictionary) -> String:
	if not profile.d.owned.has(item.id):return "buy"
	if item.has("loadout"):return "" if profile.d.get("active_"+str(item.loadout),"")==item.id else "equip"
	if item.get("slot","")=="decor":return "remove" if profile.d.get("decor","")==item.id else "equip"
	if item.get("slot","")=="hat":return "remove" if profile.d.hat==item.id else "equip"
	if item.cat=="fits":return "" if profile.d.fit==item.id else "equip"
	if item.cat=="pets" and profile.d.pet!=item.id:return "equip"
	if item.get("level",1)>profile.level(item.id):return "upgrade"
	if item.cat=="pets" and profile.d.pet==item.id:return "remove"
	return ""

func shop_input(a: String):
	var items=shop_items()
	if a=="hz_b":
		if not shop_confirm.is_empty():shop_confirm=""
		elif shop_detail:shop_detail=false;shop_focus=0
		else:close_overlay()
		return
	if not shop_detail and shop_confirm.is_empty():
		if a=="hz_x":
			shop_filter=posmod(shop_filter+1,3);shop_focus=0;return
		if a in ["hz_prev","hz_next"]:
			category=posmod(category+(-1 if a=="hz_prev" else 1),5);shop_focus=0;return
	if items.is_empty():return
	if not shop_confirm.is_empty():
		if a=="hz_a":
			var res=profile.buy(items[shop_focus].id,shop_confirm)
			announce(res.msg,2);sound("cash" if res.ok else "no")
			if res.ok:pulse(.2,.4,.08)
			shop_confirm=""
		return
	if shop_detail:
		var item=items[shop_focus]
		if a=="hz_a":
			var action=shop_action(item)
			if action in ["buy","upgrade"]:shop_confirm=action
			elif not action.is_empty():
				var res=profile.buy(item.id,action);announce(res.msg)
				if res.ok: sound("ok")
		elif a=="hz_x" and profile.d.owned.has(item.id) and int(item.get("level",1))>profile.level(item.id):shop_confirm="upgrade"
		elif a=="hz_y" and item.cat=="pets" and profile.d.pet==item.id:
			profile.buy(item.id,"remove")
		return
	match a:
		"hz_right": shop_focus=posmod(shop_focus+1,items.size())
		"hz_left": shop_focus=posmod(shop_focus-1,items.size())
		"hz_up": shop_focus=posmod(shop_focus-2,items.size())
		"hz_down": shop_focus=posmod(shop_focus+2,items.size())
		"hz_a": open_shop_detail(shop_focus)

func start_care():
	if profile.d.pet.is_empty():announce("Adopta y equipa un compañero primero.");close_overlay();return
	if profile.d.care_day==profile.d.day:announce("¡Ya cuidaste a tu compañero hoy!");close_overlay();return
	care={"index":0,"clean":0,"help":profile.d.english,"wrong":false,"order":[],"used":[]}
	mode="care";care_question()

func care_question():
	var keys=[]
	for no in range(CARE.size()):
		if not no in care.used:keys.append("care_"+str(no))
	var ordered=profile.memory.rank(profile.d,keys)
	var no=int(str(ordered[0]).substr(5)) if not ordered.is_empty() else 0
	care.used.append(no)
	var q=CARE[no];var order=[0,1,2];order.shuffle()
	care.id=no;care.q=q;care.order=order;care.help=profile.memory.scaffold(profile.d,"care_"+str(no));care.full_help=profile.d.english;care.wrong=false;care.ticket=profile.memory.begin(profile.d);selected=0

func care_answer(i: int):
	if not mode=="care" or i<0 or i>=care.order.size():return
	var ok=care.order[i]==0
	profile.remember("care_"+str(care.id),ok,care.help or care.wrong,"care",care.ticket,care.order.size())
	if not ok:
		care.wrong=true;announce(memory_feedback("care_"+str(care.id),"Casi. Prueba otra vez."));sound("no");checkpoint();return
	if not care.help and not care.wrong:care.clean+=1
	care.index+=1
	if care.index>=3:
		profile.d.care_day=profile.d.day;profile.d.pet_affinity[profile.d.pet]=mini(20,int(profile.d.pet_affinity.get(profile.d.pet,0))+1);reward(6+2*care.clean,8);checkpoint();close_overlay()
	else:checkpoint();care_question();sound("ok")

func open_review():
	mode="review";selected=0;review={"index":0,"clean":0,"help":profile.d.english,"wrong":false,"queue":living.review_queue()};review_question()

# A recall offer is optional. Revealing a model makes the following pick
# assisted, even if the player rated their own attempt as ready.
func begin_recall(key:String,kind:String,cue:String,translation:String,model:String,model_en:String)->bool:
	if test_mode or cue.is_empty() or model.is_empty():return false
	var m=profile.memory
	var now=m.clock_now()
	if not Recall.offer(profile.d.recall,key,now,recall_offered,m.local_day(now)):return false
	recall_ui={"key":key,"kind":kind,"cue":cue,"translation":translation,"model":model,"model_en":model_en,"phase":0,"rating":0,"translated":false}
	return true

func recall_input(a:String):
	if recall_ui.phase==0:
		if a=="hz_y" and recall_ui.kind=="say":recall_ui.translated=true
		elif a=="hz_lb" and recall_ui.kind=="say":speak(recall_ui.cue)
		elif a=="hz_a":
			recall_ui.phase=1;recall_ui.rating=0
			speak(recall_ui.model)
		elif a=="hz_b":finish_recall(-1)
	else:
		if a in ["recall_rate_0","recall_rate_1","recall_rate_2"]:
			finish_recall(int(a.right(1)))
		elif a in ["hz_up","hz_down"]:
			recall_ui.rating=clampi(int(recall_ui.rating)+(1 if a=="hz_down" else -1),0,2)
			input_delay=.12
		elif a=="hz_a":finish_recall(int(recall_ui.rating))
		elif a=="hz_b":finish_recall(-1)

func finish_recall(rating:int):
	if recall_ui.is_empty():return
	var r=recall_ui
	recall_ui={}
	var assisted=int(r.phase)>0 or bool(r.translated)
	if rating>=0 and int(r.phase)>0:
		var now=profile.memory.clock_now()
		Recall.rate(profile.d.recall,r.key,rating,now,profile.memory.local_day(now),profile.memory.bias*60)
		checkpoint()
	if r.kind=="say" and mode=="construct":
		if assisted:journey.puzzle.help=true;journey.sync_route_help()
	elif r.kind=="read" and mode=="review":
		if assisted:review.help=true;review.listen_only=false
		elif review.listen_only:speak(review.q.line)
	selected=0;input_delay=.15

func recall_due_count()->int:
	var n=0
	var now=profile.memory.clock_now()
	for key in profile.d.recall:
		if Recall.is_due(profile.d.recall,key,now):n+=1
	return n

func review_question():
	if review.queue.is_empty():close_overlay();return
	var q=review.queue[int(review.index)]
	review.q=q;review.options=living.options(q);review.help=profile.d.english;review.full_help=profile.d.english;review.wrong=false;review.ticket=profile.memory.begin(profile.d);selected=0
	var row=profile.d.learn.get(q.id,{})
	review.listen_only=profile.d.voice and not profile.d.english and maxi(int(row.get("stage",0)),int(profile.memory.row(profile.d,q.id).stage))>=2 and content.voices.has(q.line) and not test_mode
	last_voice=""
	var seen=int(profile.memory.row(profile.d,q.id).attempts)>0 or int(row.get("stage",0))>0
	var offered=false
	if seen:offered=begin_recall("read_"+str(q.id),"read",str(q.en),"",str(q.line),"")
	if review.listen_only and not offered:speak(q.line)
func review_answer(i: int):
	if mode!="review" or i<0 or i>=review.options.size():return
	var ok=review.options[i]==review.q.line
	living.review_record(review.q.id,ok,review.help or review.wrong,review.ticket)
	if not ok:review.wrong=true;announce("Casi. Prueba otra vez.",2);sound("no");checkpoint();return
	speak(review.q.line)
	if not review.help and not review.wrong:review.clean+=1
	review.index+=1
	if review.index>=review.queue.size():
		announce("¡Repaso completo! %d/%d sin ayuda."%[review.clean,review.queue.size()],3);checkpoint();close_overlay()
	else:checkpoint();review_question();sound("ok")

func rest():
	coast.notice=10
	profile.d.day+=1;profile.d.minute=480;profile.d.daily={};profile.d.hp=max_health()
	job={};care={};combat={};daily_spots=[
	{"id":"farol_1","p":Vector2i(8,13)},{"id":"farol_2","p":Vector2i(24,14)},{"id":"farol_3","p":Vector2i(30,21)}]
	checkpoint();announce("Día %d · Descansaste"%profile.d.day,2.5)
func cook():
	open_dialog("marsh","¿Qué necesitas para preparar una arepa?","What do you need to make an arepa?",["Harina de maíz y agua.","Café y azúcar.","Una vela y papel."],0,func():profile.d.meal=4+int(profile.bonus("meal"));profile.d.hp=max_health();announce("¡Buen provecho! +%d PV para el próximo desafío."%profile.d.meal);checkpoint(),"cocinar")
func open_fish():
	if int(profile.d.daily.get("fish",0))==profile.d.day:announce("Has pescado hoy. Vuelve mañana.");return
	profile.memory.expose(profile.d,"fish_water","home");mode="fish";selected=0;notice_timer=0;context.fish_start=Time.get_ticks_msec()/1000.0
func fish_progress() -> float:
	return fposmod((Time.get_ticks_msec()/1000.0-float(context.get("fish_start",0)))*.8,2.0)
func fish_cast():
	var p=fish_progress();p=2-p if p>1 else p
	if absf(p-.62)<.17:
		profile.d.fish+=1;profile.d.daily.fish=profile.d.day;reward(16+int(profile.bonus("fish")),8);checkpoint();close_overlay()
	else:announce("¡Casi! Observa el movimiento.",1.5)
func open_settings():
	settings_back="title" if mode=="title" else "world"
	mode="settings";selected=0
func close_settings():
	close_overlay()
	if settings_back=="title":mode="title";selected=1
func restart_progress():
	hunt.spots.clear()
	echoes.avoid=-1
	orders_duo.listening=false
	burst_left=0;burst_wait=0;chained=false
	if not profile.restart():announce(profile.error,3);mode="settings";selected=8;return
	room_id="";room_data={};job={};combat={};care={};review={};journey.puzzle={};family.call={}
	pos=Vector2(17,21);pet_pos=Vector2(17,22);return_pos=pos
	view.rebuild();refresh_route();living.last_region=-1;close_overlay();mode="title"
	announce("Empiezas de nuevo.",2.5)
func setting(i: int):
	match i:
		0:
			profile.d.english=not profile.d.english
			if profile.d.english:
				if storm.at(4):profile.d.wind_aid=true
				if not profile.d.expedition.is_empty():profile.d.expedition.assisted=true;profile.d.expedition.build_help=true
				if not job.is_empty():
					job.help=true;job.full_help=true;job.assisted=true
					orders_duo.english()
				if not profile.d.contract.is_empty():profile.d.contract.assisted=true
		1:profile.d.music=not profile.d.music;play_music("town",true);update_ambience()
		2:
			profile.d.voice=not profile.d.voice
			if not profile.d.voice:orders_duo.reveal();voice.stop()
		3:profile.d.reduce_motion=not profile.d.reduce_motion
		4:profile.d.settings.rumble=not profile.d.settings.rumble
		5:
			profile.d.settings.fps=40 if int(profile.d.settings.fps)==60 else 60;Engine.max_fps=int(profile.d.settings.fps)
		6:
			profile.d.immersion=not profile.d.immersion
			if not profile.d.immersion:orders_duo.reveal()
		7:
			profile.d.settings.tts=not profile.d.settings.tts
			if profile.d.settings.tts and not test_mode and DisplayServer.get_name()!="headless":
				var voices=DisplayServer.tts_get_voices_for_language("es")
				if voices.is_empty():announce("No hay voz española instalada. La voz grabada sigue disponible.");profile.d.settings.tts=false
				else:tts_voice=voices[0];announce("Voz del sistema disponible para frases sin grabación.")
			elif not profile.d.settings.tts and not test_mode and DisplayServer.get_name()!="headless":DisplayServer.tts_stop()
		8:mode="restart";selected=0;return
		9:checkpoint();get_tree().quit()
	checkpoint()

func speak(line: String):
	last_voice=line
	if voice==null or not profile.d.voice or test_mode or DisplayServer.get_name()=="headless":return
	if not content.voices.has(line):
		voice.stop();voice_end=-1; if_music_volume()
		if profile.d.settings.get("tts",false):
			if tts_voice.is_empty():
				var voices=DisplayServer.tts_get_voices_for_language("es")
				if not voices.is_empty():tts_voice=voices[0]
			if not tts_voice.is_empty():DisplayServer.tts_speak(line,tts_voice,70,1.0,0.92,0,true)
		return
	if profile.d.settings.get("tts",false):DisplayServer.tts_stop()
	var m=content.voices[line]
	if cached_voice_file!=str(m[0]) or cached_voice==null:
		cached_voice=AudioStreamMP3.load_from_file("res://assets/audio/"+str(m[0]));cached_voice_file=str(m[0])
	if cached_voice==null:
		voice.stop();voice_end=-1;if_music_volume();return
	# Ritmo's struggle support slows recorded lines to .9x during a fight.
	voice.pitch_scale=ritmo.voice_scale() if ritmo!=null and mode=="training" else 1.0
	voice.stream=cached_voice;voice.play(float(m[1]));voice_end=float(m[2]) if m.size()>2 and m[2]!=null else -1.0
	if_music_volume()
func update_ambience():
	if test_mode or DisplayServer.get_name()=="headless" or ambience==null:return
	var rain=profile.d.music and mode=="world" and room_id.is_empty() and living.weather_now()=="Lluvia"
	if rain and not ambience.playing and FileAccess.file_exists("res://assets/audio/rain_ambient.mp3"):
		ambience.stream=AudioStreamMP3.load_from_file("res://assets/audio/rain_ambient.mp3")
		if ambience.stream:ambience.stream.loop=true;ambience.play()
	elif not rain and ambience.playing:ambience.stop()
func if_music_volume():
	if music:music.volume_db=-28 if voice and voice.playing else -18
func play_music(name: String,force=false):
	if music==null or test_mode or DisplayServer.get_name()=="headless":return
	if not profile.d.music:music.stop();music_name="";return
	if not force and name==music_name and music.playing:return
	var stream=AudioStreamMP3.load_from_file("res://assets/audio/music_"+name+".mp3")
	if stream:
		music.stream=stream;music_name=name;music.play();if_music_volume()
var sound_cache={}
func sound(name: String):
	if fx==null or test_mode or DisplayServer.get_name()=="headless":return
	var p="res://assets/audio/music_"+name+".mp3"
	if not sound_cache.has(p):sound_cache[p]=AudioStreamMP3.load_from_file(p) if FileAccess.file_exists(p) else null
	if sound_cache[p]:fx.stream=sound_cache[p];fx.play()
func pulse(weak: float,strong: float,duration: float):
	if test_mode or not profile.d.settings.get("rumble",true) or gamepad_id<0 or not Input.get_connected_joypads().has(gamepad_id):return
	Input.start_joy_vibration(gamepad_id,weak,strong,duration)

# ---- Chapter shell: buildings are chapters (data/chapters.json, model in living.gd). ----
# The training fight lives in src/training.gd: open(cid,deck), action, tick, draw, signal finished.
func setup_training(t=null):
	if t==null:
		var path="res://src/training.gd"
		if not ResourceLoader.exists(path):return
		var script=load(path)
		if script==null or not script.can_instantiate():return
		t=script.new(self)
	training=t
	if training!=null and training.has_signal("finished") and not training.finished.is_connected(_on_training_finished):
		training.finished.connect(_on_training_finished)

func enter_chapter(building:String,cid:String):
	var open=living.chapter_open(cid)
	# Old rooms keep their shop, jobs and rest even before the lesson opens.
	if content.rooms.has(building) and (open or not content.rooms[building].get("chapter_only",false)):enter_room(building)
	open_chapter(cid)
	# The card itself says why (Spanish and English); the toast only flags it.
	if not open:announce("Cerrado por ahora   ·   Closed for now",2.2)

func open_chapter(cid:String):
	if not living.chapter_index.has(cid):close_overlay();return
	chapter_id=cid;mode="chapter";selected=0;input_delay=.12;motion_grace=.18

func chapter_input(a:String):
	var menu=living.chapter_menu(chapter_id)
	if a in ["hz_up","hz_down","hz_left","hz_right"]:input_delay=.13
	match a:
		"hz_b":close_overlay()
		"hz_up","hz_left":selected=posmod(selected-1,menu.size())
		"hz_down","hz_right":selected=posmod(selected+1,menu.size())
		"hz_lb":
			var brief=living.chapter_index[chapter_id].get("brief",[])
			if not brief.is_empty():speak(str(brief[0].get("es","")))
		"hz_a":chapter_choose(menu[clampi(selected,0,menu.size()-1)])

func chapter_choose(entry:Dictionary):
	if not entry.get("ok",true):
		announce(str(entry.get("reason","Todavía no.")),3);sound("no");return
	var cid=chapter_id
	match str(entry.id):
		"brief":start_training(cid,"brief")
		"boss":
			if str(living.chapter_index[cid].get("boss",{}).get("kind",""))=="chase":start_chapter_chase(cid)
			else:start_training(cid,"boss")
		"elite":start_training(cid,"elite")
		"tower":close_overlay();chase.open_tower()
		"clinic":
			if orders!=null:orders.open_clinic()
		"exit":
			close_overlay()
			if not room_id.is_empty():leave_room()

func start_training(cid:String,deck:String):
	if training==null:
		announce("El entrenamiento todavía no está listo.",2.5);return
	chapter_id=cid
	training.open(cid,deck)
	if training.active:mode="training";selected=0;input_delay=.15
	elif mode=="training":open_chapter(cid)

# Called by training.gd the moment a fight is won, before its end card: the clear, the
# ribbon and the fixed pay are saved now, so quitting from the card loses nothing.
func training_cleared(result:Dictionary)->Dictionary:
	var out=living.chapter_record(result)
	if out.get("ribbon",false):
		sound("rank")
		# A boss win can close a Nivel on the ladder; the ceremony waits for the barrio.
		if orders!=null:orders.refresh()
	return out

func _on_training_finished(result:Dictionary):
	# A Clinic treatment goes back to the Clinic, never to a chapter card.
	if result.get("clinic",false)==true:
		if orders!=null:orders.open_clinic()
		else:close_overlay()
		return
	var cid=str(result.get("chapter",chapter_id))
	var deck=str(result.get("deck",""))
	if deck=="brief":
		# The brief has no grade. Finishing it goes straight into the training fight.
		if result.get("won",false)==true:
			start_training(cid,"train")
			if mode=="training":return
		open_chapter(cid);return
	# A win the module already recorded is not recorded twice.
	var out={}
	if result.get("recorded",false)==true:
		var paid=training.get("payout") if training!=null else null
		out=paid if paid is Dictionary else {}
	else:
		out=living.chapter_record(result)
		if out.get("ribbon",false) and orders!=null:orders.refresh()
	open_chapter(cid)
	if out.get("ribbon",false):
		var c=living.chapter_index.get(cid,{})
		announce("Cinta: "+str(c.get("ribbon",{}).get("name",""))+(" · Se abre el capítulo %d"%living.chapter_number(out.unlocked) if not str(out.unlocked).is_empty() else ""),2.5)
		if result.get("recorded",false)!=true:sound("rank")
	elif out.get("first",false) and deck=="train":announce("Entrenamiento completo · El jefe te espera.",2.5)

func start_chapter_chase(cid:String):
	var ids=living.chapter_index[cid].get("boss",{}).get("chase_ids",[]).map(func(v):return str(v)).filter(func(v):return chase.order_list.has(v) and not chase.held(v))
	if ids.is_empty():announce("La Sombra no está por aquí ahora.",2.5);return
	var pick=""
	for id in ids:
		if not chase.data().runs.has(id):pick=id;break
	if pick.is_empty():pick=ids[posmod(int(profile.d.day),ids.size())]
	chase.open()
	if mode!="chase":announce("La Sombra no está por aquí ahora.",2.5);return
	chase.spot=chase.order_list.find(pick);chase.elite=false;chase.perk=-1;chase.tower=false
	chase.begin()
	chapter_chase={"cid":cid,"id":pick,"done":false,"won":false}
	announce("Jefe del capítulo %d · %s"%[living.chapter_number(cid),str(living.chapter_index[cid].get("boss",{}).get("title",""))],3)

# A catch on the chapter's chase is the boss win. Leaving the chase brings the chapter card back.
func chapter_chase_check():
	if chapter_chase.is_empty():return
	if mode=="chase":
		if not chapter_chase.done and chase.phase=="end":
			chapter_chase.done=true
			if chase.caught and not chase.elite and str(chase.key())==chapter_chase.id:
				chapter_chase.won=true
				var rec=living.chapter_record({"chapter":chapter_chase.cid,"deck":"boss","won":true,"stars":3,"right":0,"wrong":chase.missed.size(),"missed_ids":[],"won_by":"chase"})
				chapter_chase.first=rec.get("first",false)==true
				if orders!=null:orders.refresh()
		return
	var cid=str(chapter_chase.cid);var won=chapter_chase.won;var first=chapter_chase.get("first",false)==true
	chapter_chase={}
	if mode=="world":
		# The first win on the last boss plays the ending straight away (B skips it).
		if won and first and cid==ending.LAST_CHAPTER:
			ending.open();return
		open_chapter(cid)
		if won:announce("Cinta: "+str(living.chapter_index[cid].get("ribbon",{}).get("name","")),4)

# ---- Órdenes de hoy, El Director and Ritmo ----
func setup_hub():
	orders=preload("res://src/orders.gd").new(self)
	orders.go.connect(_on_orders_go)
	orders.closed.connect(close_overlay)
	director=preload("res://src/director.gd").new(self)
	director.finished.connect(_on_director_finished)
	ritmo=preload("res://src/ritmo.gd").new(self)

# A free tile beside a door, nearest first, so a Go from the hub lands where A enters.
func door_tile(door:Vector2)->Vector2:
	var best=Vector2(-999,-999);var dist=INF
	for dy in range(-2,3):
		for dx in range(-2,3):
			var p=Vector2i(int(round(door.x))+dx,int(round(door.y))+dy)
			if blocked(p,"") or living.locked(p):continue
			var dd=Vector2(p).distance_to(door)
			if dd<1.0 or dd>=1.7:continue
			if dd<dist:best=Vector2(p);dist=dd
	return best

# Walk-free travel: the hub's Go puts you at the target's door (the route marker would lead
# there anyway). Returns false when no free tile was found; the route still points there.
func travel_to(building:String)->bool:
	var door=Vector2(-999,-999)
	for b in builds:
		if str(b.id)==building:door=Vector2(b.dx,b.dy)
	if door.x==-999:return false
	if not room_id.is_empty():leave_room()
	var spot=door_tile(door)
	if spot.x==-999:
		route_on=true;refresh_route();return false
	pos=spot;pet_pos=spot;burst_left=0;moving=false
	view.rebuild();checkpoint();refresh_route();context=nearest()
	return true

func _on_orders_go(t:Dictionary):
	var kind=str(t.get("kind",""))
	close_overlay()
	match kind:
		"chapter":
			var cid=str(t.get("id",""))
			if not living.chapter_index.has(cid):return
			var building=str(t.get("building",living.chapter_index[cid].get("building","")))
			travel_to(building)
			enter_chapter(building,cid)
			if mode!="chapter":return
			var want="boss" if str(t.get("deck",""))=="boss" else "brief"
			var menu=living.chapter_menu(cid)
			for i in range(menu.size()):
				if str(menu[i].id)==want and menu[i].get("ok",true):selected=i
		"clinic":
			travel_to(str(t.get("building","clinic")))
			if orders!=null:orders.open_clinic()
		"chase":
			chase.open_from_orders(str(t.get("id","")))
			if mode!="chase" and orders!=null:orders.open()

func open_lesson(id:String)->bool:
	if director==null or not director.has_lesson(id):return false
	if director.open_lesson(id).is_empty():return false
	mode="director";selected=0;input_delay=.15
	return true

# An incoming call card on the family phone: Rina or Tachi going over a missed line.
func incoming_call()->Dictionary:
	if director==null:return {}
	var list=director.calls()
	return list[0] if not list.is_empty() else {}
func answer_call()->bool:
	var c=incoming_call()
	if c.is_empty():return false
	return open_lesson(str(c.npc_id))

func _on_director_finished(_r):
	if mode=="director":close_overlay()

func run_self_test():
	var runner=load("res://tests/self_test.gd").new()
	await runner.run(self)

func _exit_tree():
	for player in [voice,music,fx,ambience]:
		if is_instance_valid(player):
			player.stop();player.stream=null

func run_visual_qa():
	await load("res://tests/visual_check.gd").new().run(self)
