extends RefCounted
# Chapter brief and training fight, one building at a time (data/chapters.json).
# Brief: scene lines, rule cards, three examples heard before they are shown, a trap.
# Fight: the speaker says a line, the player answers with A/B/X/Y. A right answer
# lunges and lowers the foe's Respeto, with an optional 1.1 s strike bar that is only
# a bonus; its timing sets the stars, which measure rhythm, not accuracy. A miss shows
# the right line and why the pick means something else, then the line comes back
# after one other prompt. PV is tension inside the fight only:
# a KO restarts the fight at full PV and keeps everything earned. Every graded answer
# goes through profile.remember() exactly once per ticket. No timers on answers.
# Boss and elite fights add a fight layer on top (never a timer): the boss shows its next
# move as an intent (src/boss_intent.gd), a «¡Contra!» window opens while the line plays and
# a right, unaided answer inside it is a Counter (more Respeto, heavier hit, "Golpes
# seguidos"). Three Counters fill a shield that blocks the PV of the next miss. Waiting past
# the window is always fine: the answer still lands as a normal hit. A third of the lines in,
# the boss gets serious and its chapter's hardest lines come first; from then on a voiced
# line is listen-first: its transcript stays hidden until LB or the answer, with no English,
# and its Counter must be heard (answered before LB). Two thirds in, Respeto can break: a strong
# run ends the boss early and the unasked lines are spared (paid, never graded).
# The speaker's own portrait fills the big slot (chapters.json boss.art); with none, the
# guardian does.
# Training fights get a light version of the same layer (has_layer): the intent line, a
# longer and gentler counter window with a smaller bonus, Golpes seguidos and the Escudo,
# but no second phase and no rhythm-star bonus for a Counter. The Clinic has none of it.
# The counter window starts counting only after a recorded line has finished playing.
signal finished(result)

const BossIntent=preload("res://src/boss_intent.gd")
# Counter window: opens with the boss line, longer for longer lines. Only a bonus.
const COUNTER_MIN:=3.0
const COUNTER_MAX:=6.5
const COUNTER_BONUS:=5.0
# Training: a longer window and a smaller bonus (lower stakes than a boss).
const TRAIN_WINDOW_SCALE:=1.5
const TRAIN_COUNTER_BONUS:=2.5
# Serious phase: a voiced line is heard before it is read.
const LISTEN_FIRST_ES:="Escucha primero. LB muestra la frase."
const LISTEN_FIRST_EN:="Listen first: LB shows the line. No English here."
# The second phase starts by lines answered, not by Respeto (a Counter moves Respeto far, so
# a Respeto mark fired on line 2): a third of the boss's lines first, and never before two.
const SERIOUS_SHARE:=1.0/3.0
# Skill can end a boss early: once two thirds of its lines are answered, Respeto may break.
# Lines left unasked are spared (paid, never graded, never a miss).
const BREAK_SHARE:=2.0/3.0
const BANNER_TIME:=1.8
# Three Counters fill the shield; a full shield takes the PV of the next boss miss. The miss
# is still graded as a miss (memory is honest); only the in-fight damage is blocked.
const SHIELD_AT:=3
# Stars measure rhythm, never accuracy: each right answer scores its strike (a Counter or a
# critical is best). A miss never lowers them; its retry earns a strike like any other line.
const BEAT_SCORE={"crit":1.0,"great":.8,"hit":.6,"glance":.35,"":.35}
# Final blow: the scene runs at this speed for SLOWMO_TIME real seconds, then the ribbon flies.
const SLOW:=.3
const SLOWMO_TIME:=.9
const FINALE_TIME:=1.4
const STRIKE_WINDOW:=1.1
const STRIKE_CENTER:=0.55
const BASE_HIT:=10.0
const PV_MAX={"train":32,"boss":30,"elite":30,"clinic":40}
# The Clinic heals: a miss there costs no PV at all.
const MISS_COST={"train":8,"boss":10,"elite":15,"clinic":0}
# Before a boss or rematch with PV under this share, a friendly offer: a free heal or fight anyway.
const LOW_PV=.5
const Escalera=preload("res://src/escalera.gd")
const GrammarCard=preload("res://src/grammar_card.gd")
const CafeCounter=preload("res://src/cafe_counter.gd")
const SLOTS=["hz_a","hz_b","hz_x","hz_y"]
const KEYS=["A","B","X","Y"]
const MODE_LABEL={"listen":"Escucha","read":"Lee","respond":"Responde"}
const BACKDROP={"clinic":"bg_cafe","orderly":"bg_cafe","lounge":"bg_cafe","bx":"bg_street","fin":"bg_plaza","sq":"bg_plaza","mpf":"bg_plaza","casa_muelle":"bg_plaza","heritage":"bg_spire","gym":"bg_spire","spire":"bg_spire"}
# Same palette as interface.gd (the night-slate blend is a later milestone).
const DARK=Color("#0f172af8")
const DEEP=Color("#090d1ef3")
const PANEL=Color("#151d36ed")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")

var game
var active:=false
var chapter_id:=""
var deck:="train"           # train | boss | elite | clinic (a "brief" open becomes train)
var opened_as:=""
var chapter:Dictionary={}
var phase:="idle"           # offer, brief, ask, right, wrong, ko, end
# Brief
var cards:Array=[]
var card:=0
var revealed:=true
var english:=false
var cafe_counter=CafeCounter.new()
# Fight
var items:Array=[]
var queue:Array=[]          # indices into items, front is on screen
var current:=-1
var order:Array=[]          # slot -> choice index for the prompt on screen
var picked:=-1
var safe_rehearsal:=false    # first attempt at an unfamiliar concept in a guided brief
var reply_pending:=false     # optional aloud attempt before any reply cards are shown
var english_seen:=false     # English shown before answering: the answer is assisted
var attempts:Dictionary={}  # item id -> answers so far (kept across a KO)
var first:Dictionary={}     # item id -> right on its first answer
var choice_help:Dictionary={} # item id -> help on its first correct selection this run
var missed:Array=[]
var right:=0
var wrong:=0
var pv:=0
var pv_max:=0
var respect:=0.0
var respect_max:=0.0
var combo:=0
var kos:=0
var crits:=0
var pesos:=0
var xp:=0
var rewarded:Dictionary={}
var strike_t:=0.0
var strike_done:=true
var strike_grade:=""
var strike_mult:=1.0
var lunge:=0.0
var hitstop:=0.0
var nudge:=0.0
var flash:=0.0
var message:=""
var day:=0
var won:=false
var left:=false
var last_line:=""
var last_memory:Dictionary={}
var graded:Dictionary={}
var run_tickets:Dictionary={} # "item#attempt" -> memory ticket, fresh for every run
var recorded:=false           # the win is saved the moment the fight ends, before the end card
var payout:Dictionary={}      # what the caller really paid for this win (living.chapter_record)
var jolt:=0.0
var sparks:Array=[]
var stamp:=0.0
var fx_rng:=RandomNumberGenerator.new()
var data:Dictionary={}
var people:Dictionary={}
# PV carried from a training fight into the same chapter's boss, until the room refills it.
var carry_chapter:=""
var carry_share:=1.0
var start_share:=1.0
var offer_share:=1.0
var coins_new:Array=[]
# Boss fight layer (boss and elite decks only).
var intent:Dictionary={}      # the move on screen (for the line being asked)
var counter_t:=0.0            # time since the line was shown
var counter_win:=0.0          # the bonus window for this line
var countered:=false          # this right answer was a Counter
var counters:=0
var serious:=false            # second phase: after a third of the boss's lines
var shield:=0                 # Counters toward the shield (boss and elite)
var shielded:=false           # this miss was blocked by a full shield
var beats:Array=[]            # one rhythm score per right answer (stars)
var banner_t:=0.0
var slowmo:=0.0
var finale_t:=0.0
var lunge_len:=.26
var listen_first:=false       # serious phase, voiced line: heard before it is read
var line_shown:=true          # the transcript is on screen (LB or the answer shows it)
var peeked:=false             # listen-first line read through LB before answering (no heard Counter)
var asked:Dictionary={}       # item id -> answered in this run (reset on a KO restart)
var cleared:Dictionary={}     # item id -> answered right in this run
var spared:Array=[]           # boss lines left unasked when Respeto broke early

func _init(g=null):
	game=g

# Data --------------------------------------------------------------------------
func load_data():
	if not data.is_empty():return
	var c=game.content if game!=null else null
	var raw=null
	if game!=null and game is Object:raw=game.get("chapters")
	if raw is Array:raw={"chapters":raw}
	if not (raw is Dictionary and raw.get("chapters",[]) is Array and not raw.get("chapters",[]).is_empty()):
		raw=c.read_json("chapters",{}) if c!=null else {}
	data=raw if raw is Dictionary else {}
	people={"hero":{"name":"Tú","portrait":"heroEmilyPort:hero","color":"#4f7a66"}}
	var cast=c.cast if c!=null else {}
	for nc in data.get("new_cast",[]):
		if not nc is Dictionary:continue
		var info=cast.get(str(nc.get("cast","")),{})
		people[str(nc.id)]={"name":str(nc.get("name",nc.id)),"portrait":str(info.get("portrait","")) if info is Dictionary else "","color":"#4f7a66"}
	if c!=null:
		for p in c.read_json("family",{}).get("people",[]):
			if p is Dictionary and p.has("id"):
				people[str(p.id)]={"name":str(p.get("name",p.id)),"portrait":str(p.get("portrait","")),"color":str(p.get("color","#4f7a66"))}

func chapters()->Array:
	load_data()
	var list=data.get("chapters",[])
	return list if list is Array else []

func find_chapter(id:String)->Dictionary:
	for c in chapters():
		if c is Dictionary and str(c.get("id",""))==id:return c
	return {}

func person(id:String)->Dictionary:
	if people.has(id):return people[id]
	return {"name":id.capitalize(),"portrait":"","color":"#4f7a66"}

func valid(it)->bool:
	if not it is Dictionary or not it.get("choices") is Array:return false
	var n=it.choices.size()
	if n<2 or n>4:return false
	var ok=0
	for ch in it.choices:
		if ch is Dictionary and ch.get("ok",false)==true:ok+=1
	return ok==1 and not str(it.get("id","")).is_empty()

func deck_items(which:String)->Array:
	var src=[]
	if which=="train":src=chapter.get("train",[])
	else:src=chapter.get("boss",{}).get("items",[])
	var out=[]
	for it in src:
		if valid(it):out.append(it)
	# Elite rematch: the boss lines only, in mirror order, no English.
	if which=="elite":out.reverse()
	return out

func today()->int:
	if game==null or game.profile==null:return 0
	var m=game.profile.memory
	return m.local_day(m.clock_now())

# Voice -------------------------------------------------------------------------
func say(line:String):
	if line.is_empty():return
	last_line=line
	if game!=null and game.has_method("speak"):game.speak(line)
func voiced(entry:Dictionary)->bool:
	if entry.get("voiced",false)==true:return true
	return game!=null and game.content!=null and game.content.voices.has(str(entry.get("es","")))
# The line can really be heard now: voices are on and its recording is on disk. Listen-first
# hides a line only then, so a muted game or a missing file never starts the ear test silent.
func hearable(entry:Dictionary)->bool:
	if game==null or game.content==null or not voiced(entry):return false
	if game.profile!=null and game.profile.d.get("voice",true)==false:return false
	var m=game.content.voices.get(str(entry.get("es","")))
	if not m is Array or m.is_empty():return false
	return FileAccess.file_exists("res://assets/audio/"+str(m[0]))
func sfx(name:String):
	if game!=null and game.has_method("sound"):game.sound(name)

# Open / close ------------------------------------------------------------------
func open(id:String,which:String="brief"):
	load_data()
	chapter=find_chapter(id)
	if chapter.is_empty():
		active=false;return
	chapter_id=id;opened_as=which
	deck="train" if which in ["brief","train"] else (which if which in ["boss","elite"] else "train")
	start_share=1.0;coins_new=[]
	cards=[];card=0;english=false;attempts={};first={};choice_help={};missed=[];right=0;wrong=0
	kos=0;crits=0;pesos=0;xp=0;rewarded={};graded={};run_tickets={};combo=0;won=false;left=false
	recorded=false;payout={};jolt=0.0;sparks=[];stamp=0.0;fx_rng.seed=hash(id+which)
	message="";last_memory={};items=deck_items(deck);day=today();reset_boss()
	active=true
	if which=="brief":
		english=guided_brief() or (game!=null and game.profile!=null and game.profile.d.get("english",false))
		for c in chapter.get("brief",[]):
			if c is Dictionary:cards.append(c)
	elif deck in ["boss","elite"]:
		var boss=chapter.get("boss",{})
		var intro=boss.get("intro",{})
		cards.append({"kind":"scene","who":str(boss.get("who",chapter.get("teacher",""))),"es":str(intro.get("es","")),"en":str(intro.get("en","")),"voiced":intro.get("voiced",false),"title":str(boss.get("title",""))})
		# Low PV before the boss: never a gate, just a friendly offer.
		offer_share=pv_share()
		if offer_share<LOW_PV:
			phase="offer";return
	if cards.is_empty():start_fight()
	else:
		phase="brief";show_card()

# The Clinic deck: an explicit list of training-style items (src/orders.gd clinic_items).
# Only a due, unaided right advances a wound; memory.gd enforces that, not this deck.
func open_items(list:Array,which:String="clinic"):
	load_data()
	chapter={"id":which,"name":"La Clínica","name_en":"The Clinic","building":"clinic","boss":{},"train":list}
	chapter_id=which;opened_as=which;deck="clinic"
	cards=[];card=0;english=false;attempts={};first={};choice_help={};missed=[];right=0;wrong=0
	kos=0;crits=0;pesos=0;xp=0;rewarded={};graded={};run_tickets={};combo=0;won=false;left=false
	recorded=false;payout={};jolt=0.0;sparks=[];stamp=0.0;fx_rng.seed=hash("clinic%d"%list.size())
	message="";last_memory={};day=today();start_share=1.0;coins_new=[];reset_boss()
	items=[]
	for it in list:
		if valid(it):items.append(it)
	active=not items.is_empty()
	if active:start_fight()

func reset_boss():
	intent={};counter_t=0.0;counter_win=0.0;countered=false;counters=0;serious=false
	banner_t=0.0;slowmo=0.0;finale_t=0.0;lunge_len=.26;shield=0;shielded=false;beats=[]
	listen_first=false;line_shown=true;peeked=false;asked={};cleared={};spared=[]

func is_boss()->bool:
	return deck in ["boss","elite"]
# The fight layer (intent, counter, Golpes seguidos, Escudo): bosses in full, training light.
func has_layer()->bool:
	return deck in ["train","boss","elite"]

# The bonus window grows with the line: a long line needs more time to hear and read.
# Training gets a longer, gentler window.
func counter_window_for(it:Dictionary)->float:
	var w=clampf(2.5+str(it.get("es","")).length()*.045,COUNTER_MIN,COUNTER_MAX)
	return w*TRAIN_WINDOW_SCALE if deck=="train" else w
func counter_bonus()->float:
	return COUNTER_BONUS if is_boss() else TRAIN_COUNTER_BONUS
# The «¡Contra!» prompt is up: line on screen, inside the window, no English seen, first try.
# A listen-first line is a heard Counter: reading it through LB is always fine, but the bonus
# goes to an answer given before LB.
func counter_open()->bool:
	return has_layer() and phase=="ask" and counter_t<counter_win and not reply_pending and not english_seen and not peeked and not missed.has(str(item().get("id","")))
# A recorded line is still playing through the game's voice player (game.voice). The counter
# window waits for it to finish, so hearing the whole line never costs the bonus.
func voice_busy()->bool:
	if game==null or not game is Object or not voiced(item()):return false
	var v=game.get("voice")
	return v!=null and v is Object and v.get("playing")==true
# Serious phase, voiced line, not yet revealed: the transcript is hidden.
func line_hidden()->bool:
	return listen_first and not line_shown and phase=="ask"
# The chapter's authored per-concept intents (chapters.json "intents").
func authored_intents()->Dictionary:
	var a=chapter.get("intents",{})
	return a if a is Dictionary else {}

# The concept the boss saves for its second phase: chapters.json boss.hard, else its most used.
func hard_concept()->String:
	var boss=chapter.get("boss",{})
	var h=str(boss.get("hard","")) if boss is Dictionary else ""
	if not h.is_empty():return h
	var count={};var best="";var top=0
	for it in items:
		var c=str(it.get("concept",""))
		count[c]=int(count.get(c,0))+1
		if int(count[c])>top:top=int(count[c]);best=c
	return best

# Lines answered so far in this fight (each line once, right or wrong).
func answered()->int:
	return asked.size()
# The second phase starts after this many lines (a third of the boss, at least two).
func serious_after()->int:
	return maxi(2,ceili(items.size()*SERIOUS_SHARE))
# Respeto may break once this many lines are answered (two thirds of the boss).
func break_after()->int:
	return maxi(1,ceili(items.size()*BREAK_SHARE))
func breakable()->bool:
	return is_boss() and answered()>=break_after()
# A queued line may be spared by an early break only when it is not a pending retry and its
# point was already met: answered right in this fight, or practiced before (the chapter's
# training). So a break never skips a point the player has not met yet.
func can_spare(q)->bool:
	var it=items[int(q)]
	if missed.has(str(it.get("id",""))):return false
	return practiced(str(it.get("concept","")))
func practiced(cpt:String)->bool:
	if cpt.is_empty():return false
	for id in cleared:
		for o in items:
			if str(o.get("id",""))==str(id) and str(o.get("concept",""))==cpt:return true
	if game==null or game.profile==null:return false
	var m=game.profile.memory
	if m==null or not m.has_method("row") or not m.has_method("card_id"):return false
	var r=m.row(game.profile.d,m.card_id(cpt))
	return r is Dictionary and int(r.get("attempts",0))>0

# After a third of the lines the boss gets serious once and its hardest lines move to the front
# (order only; nothing is added, so stars and grades are unchanged).
func check_serious():
	if serious or not is_boss() or queue.is_empty() or answered()<serious_after():return
	serious=true;banner_t=BANNER_TIME
	var hard=hard_concept();var front=[];var back=[]
	for q in queue:
		if str(items[int(q)].get("concept",""))==hard:front.append(q)
		else:back.append(q)
	queue=front+back
	sfx("rank")

# The intent of the next line, for the feedback strip ("what's coming").
func next_intent()->Dictionary:
	if not has_layer() or queue.is_empty():return {}
	var nx=items[int(queue[0])]
	return BossIntent.for_item(nx,serious,missed.has(str(nx.get("id",""))),authored_intents())

# The big slot: the speaker's own portrait (chapters.json boss.art). Empty or unknown keys fall
# back to the guardian sprite (guardian_art), drawn as before.
func boss_art_ref()->String:
	var boss=chapter.get("boss",{})
	var ref=str(boss.get("art","")) if boss is Dictionary else ""
	if ref.split(":").size()!=2:return ""
	return ref
func boss_portrait():
	var ref=boss_art_ref()
	if ref.is_empty() or game==null or game.content==null:return null
	var bits=ref.split(":")
	return game.content.sprite(bits[0],bits[1])
# Relatives in Florida only ever appear on a call.
func boss_on_call()->bool:
	var boss=chapter.get("boss",{})
	return boss is Dictionary and (boss.get("call",false)==true or str(boss.get("who","")) in ["tachi","rina"])

# PV left from this chapter's training fight (and the barrio PV, if lower), as a share of full.
func pv_share()->float:
	var share=carry_share if carry_chapter==chapter_id else 1.0
	if game!=null and game.profile!=null and game.has_method("max_health"):
		var top=maxf(1.0,float(game.max_health()))
		share=minf(share,clampf(float(game.profile.d.get("hp",top))/top,0.0,1.0))
	return share
# The room refills PV when you leave it (wiring: game.leave_room calls this).
func refill():
	carry_chapter="";carry_share=1.0

func offer_action(a:String):
	match a:
		"hz_a":
			# Free heal: full PV for the boss, and the barrio PV too.
			refill();start_share=1.0
			if game!=null and game.profile!=null and game.has_method("max_health"):game.profile.d.hp=game.max_health()
			sfx("ok");after_offer()
		"hz_x","hz_y":
			start_share=maxf(.1,offer_share);after_offer()
		"hz_b","hz_menu":leave()

func after_offer():
	phase="brief";card=0
	if cards.is_empty():start_fight()
	else:show_card()

func close():
	if not active:return
	active=false
	finished.emit(result())

func leave():
	won=false;left=true;close()

func result()->Dictionary:
	var r={"chapter":chapter_id,"deck":deck,"stars":stars(),"right":right,"wrong":wrong,"missed_ids":missed.duplicate(),"won":won,
		"left":left,"kos":kos,"crits":crits,"pesos":pesos,"xp":xp,"brief":opened_as=="brief","recorded":recorded,
		"choice_help":choice_summary()}
	if deck=="clinic":r["clinic"]=true
	if not coins_new.is_empty():r["coins"]=coins_new.duplicate()
	if deck in ["boss","elite"]:
		r["boss_kind"]=str(chapter.get("boss",{}).get("kind","room"))
		r["chase_ids"]=chapter.get("boss",{}).get("chase_ids",[]).duplicate()
		if won and deck=="boss":r["ribbon"]=chapter.get("ribbon",{}).duplicate()
		r["counters"]=counters
		r["spared"]=spared.duplicate()
	return r

# Stars are the rhythm of the win: the average strike score of the right answers (a Counter
# counts as a critical). First-try accuracy is shown on the card as feedback only, so a miss
# never lowers the stars, the pay or the rank.
func rhythm()->float:
	if beats.is_empty():return 0.0
	var sum=0.0
	for b in beats:sum+=float(b)
	return sum/float(beats.size())
func stars()->int:
	if not won or items.is_empty():return 0
	var share=rhythm()
	if share>=.75:return 3
	if share>=.5:return 2
	return 1

# Brief -------------------------------------------------------------------------
func show_card():
	var c=cards[card]
	if c.get("counter",false)==true:cafe_counter.reset()
	# A listening card waits for an explicit reveal. Never change A from "see" to
	# "next" while the player is deciding. Muted/missing recordings show text immediately.
	revealed=str(c.get("kind",""))!="example" or not hearable(c)
	if str(c.get("kind","")) in ["scene","example"] and voiced(c):say(str(c.get("es","")))

func next_card():
	if not revealed:
		revealed=true;return
	if card<cards.size()-1:
		card+=1;show_card()
	else:start_fight()

func prev_card():
	if card==0:
		leave();return
	card-=1;show_card();revealed=true

func brief_action(a:String):
	if cards[card].get("counter",false)==true and a not in ["hz_b","hz_rb","hz_menu"]:
		var result=cafe_counter.action(a)
		if result=="done":next_card()
		elif result in ["pickup","serve"]:sfx("ok")
		return
	match a:
		"hz_a","hz_right","hz_down":next_card()
		"hz_b","hz_left","hz_up":prev_card()
		"hz_lb":say(str(cards[card].get("es","")))
		"hz_y","hz_prev":english=not english
		"hz_rb":start_fight()
		"hz_menu":leave()

# Fight -------------------------------------------------------------------------
# The brief is the safe introduction. A normal rematch or boss keeps its combat rules.
func guided_brief()->bool:
	if opened_as!="brief" or game==null or game.profile==null:return false
	var d=game.profile.d
	return (d.get("immersion",true) or d.get("english",false)) and not d.get("chapters",{}).get(chapter_id,{}).get("train_done",false)

func start_fight():
	cards=[];card=0
	if items.is_empty():
		won=true;phase="end";return
	pv_max=int(PV_MAX[deck]);pv=maxi(1,roundi(pv_max*clampf(start_share,0.0,1.0)))
	if deck in ["boss","elite"] and carry_chapter==chapter_id:carry_chapter=""
	queue=range(items.size());asked={};cleared={};spared=[]
	respect_max=items.size()*BASE_HIT;respect=respect_max
	combo=0;english=false;serious=false;banner_t=0.0
	present()

# Deterministic per item, per local day and per attempt; a retry moves the right answer.
func raw_order(it:Dictionary,n:int)->Array:
	var idx=range(it.choices.size())
	var rng=RandomNumberGenerator.new()
	rng.seed=hash("%s|%d|%d"%[str(it.id),day,n])
	for i in range(idx.size()-1,0,-1):
		var j=rng.randi_range(0,i)
		var tmp=idx[i];idx[i]=idx[j];idx[j]=tmp
	return idx
func correct_index(it:Dictionary)->int:
	for i in range(it.choices.size()):
		if it.choices[i].get("ok",false)==true:return i
	return 0
func shuffle_for(it:Dictionary,n:int)->Array:
	var ok=correct_index(it)
	var shown=raw_order(it,0)
	for k in range(1,n+1):
		var before=shown.find(ok)
		shown=raw_order(it,k)
		if shown.find(ok)==before:shown.push_back(shown.pop_front())
	return shown

func item()->Dictionary:
	return items[current] if current>=0 and current<items.size() else {}

func present():
	if queue.is_empty():
		finish_fight();return
	current=int(queue[0])
	var it=item()
	order=shuffle_for(it,int(attempts.get(str(it.id),0)))
	picked=-1;message="";strike_done=true;strike_grade="";hitstop=0.0;shielded=false
	# A retry in training shows the English line again; the boss and elite never do.
	safe_rehearsal=false
	var first_contact=false
	if guided_brief():
		var m=game.profile.memory
		var row=m.row(game.profile.d,m.card_id(str(it.get("concept",it.id))))
		safe_rehearsal=int(row.get("cold",0))==0 and int(attempts.get(str(it.id),0))==0
		first_contact=int(row.get("attempts",0))==0 and safe_rehearsal
	english=(deck=="train" and (missed.has(str(it.id)) or first_contact)) or (deck!="elite" and game!=null and game.profile!=null and game.profile.d.get("english",false))
	english_seen=english
	# In selected changed situations, give a first-time learner a chance to answer
	# in their own words before showing any options. It is always skippable, ungraded,
	# and opens only after at least two successful guided responses this run.
	reply_pending=first_contact and right>=2 and it.get("rehearse",false)==true
	phase="ask"
	# Fight turn: the intent is up and the counter window opens with the line.
	countered=false;counter_t=0.0
	counter_win=counter_window_for(it) if has_layer() else 0.0
	intent=BossIntent.for_item(it,serious,missed.has(str(it.id)),authored_intents()) if has_layer() else {}
	# Serious phase: a recorded line is heard first; LB or the answer shows its text. Only when
	# it can really be heard (voices on, recording on disk); otherwise the text shows as usual.
	listen_first=serious and is_boss() and hearable(it)
	line_shown=not listen_first;peeked=false
	if listen_first:english=false;english_seen=false
	var rt=pacer()
	if rt!=null:rt.shown(str(it.id))
	if voiced(it):say(str(it.get("es","")))

func toggle_english():
	if deck=="elite":
		message="Revancha: sin inglés.";return
	if listen_first:
		message="En serio: esta línea va sin inglés.  ·  No English on this line";return
	english=not english
	if english:english_seen=true

func answer(slot:int):
	if phase!="ask" or reply_pending or slot<0 or slot>=order.size():return
	var it=item()
	var id=str(it.id)
	picked=int(order[slot])
	var ch=it.choices[picked]
	var ok=ch.get("ok",false)==true
	var n=int(attempts.get(id,0))
	# One fresh memory ticket per real answer: a new run (even the same day) is new evidence,
	# while processing the same answer twice in this run reuses its ticket and grades once.
	var key="%s#%d"%[id,n]
	if not run_tickets.has(key):run_tickets[key]=new_ticket(key)
	var ticket=str(run_tickets[key])
	attempts[id]=n+1
	var assisted=english_seen or missed.has(id)
	# A Counter: right, unaided, inside the window. Missing the window only loses the bonus.
	countered=ok and counter_open()
	line_shown=true;asked[id]=true
	if ok:cleared[id]=true
	if not first.has(id):first[id]=ok
	if not graded.has(ticket):
		graded[ticket]=true
		var detail={}
		if not ok:
			var good=it.choices[correct_index(it)]
			detail={"line":str(it.get("es","")),"line_en":str(it.get("en","")),"picked":str(ch.get("es","")),"picked_en":str(ch.get("en","")),
				"intended":str(good.get("es","")),"intended_en":str(good.get("en","")),"why":str(ch.get("why","")),"hook":str(it.get("hook","")),"who":str(it.get("who",""))}
		# For the ladder (escalera.gd): how the line was met. A voiced prompt is heard first.
		detail["mode"]=str(it.get("mode",""));detail["audio"]=voiced(it) or it.get("audio",false)==true
		if game!=null and game.profile!=null:
			last_memory=game.profile.remember(str(it.get("concept",id)),ok,assisted,"clinic" if deck=="clinic" else "chapter",ticket,it.choices.size(),detail)
	queue.pop_front()
	if ok:
		if not choice_help.has(id):choice_help[id]=assisted
		right+=1;combo+=1
		# Paid on the first right answer to the line, retry or not: a miss never costs its pay.
		if not rewarded.has(id):
			rewarded[id]=true
			if deck=="clinic":xp+=2
			else:
				pesos+=4 if deck!="train" else 2
				xp+=8 if deck!="train" else 4
		phase="right";strike_t=0.0;strike_done=false;strike_mult=1.0;strike_grade=""
		lunge_len=.38 if countered else .26
		lunge=lunge_len
		burst(8+mini(combo,8)+(10 if countered else 0))
		if countered:
			counters+=1;shield=mini(SHIELD_AT,shield+1)
		sfx("ok")
	else:
		wrong+=1;combo=0
		if not missed.has(id):missed.append(id)
		if safe_rehearsal:
			# A first unfamiliar response is rehearsal, even if the player hides English.
			pass
		elif has_layer() and shield>=SHIELD_AT:
			# A full shield takes this hit: no PV lost. The miss is still graded as a miss.
			shield=0;shielded=true
			message="¡Tu escudo paró el golpe!  ·  Shield: no PV lost"
		else:pv=maxi(0,pv-int(MISS_COST[deck]))
		# Back after one other prompt (right away only if it is the last one left).
		queue.insert(mini(1,queue.size()),current)
		phase="wrong";nudge=.35
		sfx("no")
		say(str(it.choices[correct_index(it)].get("es","")))
	# Ritmo (pacing) and El Director see every answer; Ritmo may pull one line forward.
	var rt=pacer()
	if rt!=null:
		rt.observe({"id":id,"ok":ok,"mode":str(it.get("mode","")),"lesson":chapter_id,"picked":str(ch.get("es","")),"eligible":not assisted})
		queue=rt.reorder(queue,items)
	var dr=game.get("director") if game!=null and game is Object else null
	if dr!=null and dr.has_method("observe"):dr.observe(ok)

func strike():
	var off=absf(strike_t-STRIKE_CENTER)
	if off<=.06:
		strike_grade="crit";resolve(2.0);crits+=1;sfx("crit")
	elif off<=.12:
		strike_grade="great";resolve(1.5);sfx("hit")
	elif off<=.3:
		strike_grade="hit";resolve(1.1);sfx("hit")
	else:
		strike_grade="glance";resolve(.8);sfx("hit")

func resolve(mult:float):
	if strike_done:return
	strike_done=true;strike_mult=mult
	# Respeto keeps one point per line still to ask, except in a boss once two thirds are
	# answered: then only the lines that cannot be spared hold it up, and a strong run breaks it.
	var left_ids={}
	for q in queue:left_ids[q]=true
	var keep=[]
	var can_break=breakable()
	for q in left_ids:
		if not can_break or not can_spare(q):keep.append(q)
	respect=maxf(float(keep.size()),respect-BASE_HIT*mult-(counter_bonus() if countered else 0.0))
	if can_break and keep.size()<left_ids.size() and respect<=float(keep.size()):
		# Guard broken: the spared lines are paid like a right answer, never graded, never missed.
		var rest=[]
		for q in queue:
			if q in keep:rest.append(q)
			else:
				var sid=str(items[int(q)].get("id",""))
				if not spared.has(sid):spared.append(sid)
				if not rewarded.has(sid):
					rewarded[sid]=true;pesos+=4;xp+=8
		queue=rest
	if queue.is_empty():respect=0.0
	# A boss Counter counts as a critical beat; a training Counter keeps the strike's own beat.
	beats.append(1.0 if countered and is_boss() else float(BEAT_SCORE.get(strike_grade,.35)))
	# 70 ms scene-wide hit stop, then a small camera jolt (none with reduced motion).
	# A Counter hits heavier: twice the hit stop, more sparks, a slightly bigger shake.
	hitstop=.07;flash=.2;jolt=.18 if mult>=2.0 else .12
	if countered:
		hitstop=.14;flash=.3;jolt=maxf(jolt,.2);burst(10);sfx("crit")
	if is_boss() and queue.is_empty():
		# The final blow: slow motion, then the ribbon flies to the HUD on the end screen.
		slowmo=0.0 if reduced() else SLOWMO_TIME
	else:check_serious()

func new_ticket(key:String)->String:
	if game!=null and game.profile!=null:return game.profile.memory.begin(game.profile.d)
	return "%s|%s|%d"%[chapter_id,key,Time.get_ticks_usec()]

func burst(n:int):
	if reduced():return
	for i in range(n):
		var a=fx_rng.randf_range(-PI*.95,-PI*.05)
		sparks.append({"p":Vector2(1075,400),"v":Vector2(cos(a),sin(a))*fx_rng.randf_range(160,360),"life":fx_rng.randf_range(.35,.6)})

# The win is saved here, before the end card, so quitting from the card loses nothing.
# The caller pays once (living.chapter_record); the card shows what was really paid.
func finish_fight():
	won=true;phase="end";respect=0.0;stamp=0.0
	finale_t=0.0 if is_boss() and not reduced() else FINALE_TIME
	sfx("win")
	if deck=="train":
		carry_chapter=chapter_id;carry_share=float(pv)/maxf(1.0,float(pv_max))
	if deck!="clinic" and game!=null and game.profile!=null:
		var m=game.profile.memory
		Escalera.bump(game.profile.d,"wins",m.local_day(m.clock_now()))
	if deck=="clinic":
		# The Clinic pays nothing per run; its daily task does. Nothing to record for a chapter.
		recorded=true;payout={}
		return
	if not recorded and game!=null and game.has_method("training_cleared"):
		var r=result();r["recorded"]=true
		var out=game.training_cleared(r)
		payout=out if out is Dictionary else {}
		recorded=true
	# A challenge coin once the chapter's readiness reaches .90 (orders.gd pays it, once).
	var hub=game.get("orders") if game!=null and game is Object else null
	if hub!=null and hub.has_method("check_coins"):coins_new=hub.check_coins()

func restart_after_ko():
	kos+=1;pv=pv_max;asked={};cleared={};spared=[]
	queue=range(items.size())
	respect=respect_max;combo=0;serious=false;banner_t=0.0
	present()

func fight_action(a:String):
	match phase:
		"ask":
			# Revealing the reply cards is not a submitted reply. It cannot create
			# a ticket, a hit or a spoken result; the normal selection comes next.
			if reply_pending:
				match a:
					"hz_a","hz_next":reply_pending=false
					"hz_prev":toggle_english()
					"hz_lb":say(str(item().get("es","")))
					"hz_menu":leave()
				return
			var slot=SLOTS.find(a)
			if slot>=0:answer(slot)
			elif a=="hz_prev":toggle_english()
			elif a=="hz_lb":
				# LB replays the line; in a listen-first turn it also shows the text. Reading is not
				# help (the answer is graded unaided), but the heard Counter needs an answer before LB.
				if listen_first and not line_shown:peeked=true
				line_shown=true;say(str(item().get("es","")))
			elif a=="hz_menu":leave()
		"right":
			if a=="hz_a":
				if not strike_done and strike_t<STRIKE_WINDOW:strike()
				else:
					resolve(1.0);present()
			elif a in ["hz_b","hz_x","hz_y","hz_right","hz_next"] and strike_done:present()
			elif a=="hz_lb":say(str(item().choices[picked].get("es","")) if picked>=0 else "")
			elif a=="hz_menu":resolve(1.0);leave()
		"wrong":
			if a in ["hz_a","hz_right","hz_next"]:
				if pv<=0:phase="ko"
				else:present()
			elif a=="hz_lb":say(str(item().choices[correct_index(item())].get("es","")))
			elif a=="hz_menu":leave()
		"ko":
			if a=="hz_a":restart_after_ko()
			elif a in ["hz_b","hz_menu"]:leave()
		"end":
			# A press during the boss finale skips to the card; the next one closes it.
			if a in ["hz_a","hz_b","hz_menu"] and finale_t<FINALE_TIME:finale_t=FINALE_TIME
			elif a in ["hz_a","hz_b","hz_menu"]:close()

func action(a:String):
	if not active:return
	if phase=="offer":offer_action(a)
	elif phase=="brief":brief_action(a)
	else:fight_action(a)

# game.ritmo when the real game runs this fight; test stand-ins have none.
func pacer():
	if game==null or not game is Object:return null
	var rt=game.get("ritmo")
	return rt if rt!=null and rt.has_method("reorder") else null

func tick(dt:float):
	if not active:return
	if phase=="ask":
		var rt=pacer()
		if rt!=null:
			var note=rt.toast()
			if note!="":message=note
			if rt.english_on() and deck=="train" and not english:english=true;english_seen=true
	# Hit stop freezes the whole fight scene (lunge, flash, sparks, strike bar), not just the bar.
	if hitstop>0 and phase!="brief":
		var held=minf(hitstop,dt)
		hitstop-=held;dt-=held
		if dt<=0:return
	banner_t=maxf(0,banner_t-dt)
	# The «¡Contra!» window only counts time; it never ends the turn. It starts once a
	# recorded line has finished playing (game.voice), so the whole line is heard first.
	if phase=="ask" and has_layer() and not voice_busy():counter_t+=dt
	if phase=="end" and finale_t<FINALE_TIME:finale_t=minf(FINALE_TIME,finale_t+dt)
	# Final blow: the scene moves in slow motion for a moment (real time runs the slow-mo itself).
	if slowmo>0:
		slowmo=maxf(0,slowmo-dt);dt*=SLOW
	lunge=maxf(0,lunge-dt);flash=maxf(0,flash-dt);nudge=maxf(0,nudge-dt);jolt=maxf(0,jolt-dt)
	if phase=="end" and finale_t>=FINALE_TIME:stamp=minf(1.0,stamp+dt)
	for s in sparks:
		s.p+=s.v*dt;s.v.y+=520.0*dt;s.life-=dt
	sparks=sparks.filter(func(s):return s.life>0)
	if phase=="right" and not strike_done:
		strike_t+=dt
		if strike_t>=STRIKE_WINDOW:
			strike_grade="";resolve(1.0)

# Drawing -----------------------------------------------------------------------
func reduced()->bool:
	return game!=null and game.profile!=null and game.profile.d.get("reduce_motion",false)==true

func backdrop(ui):
	ui.draw_rect(Rect2(0,0,1280,800),DEEP)
	var pic=ui.scene_image(BACKDROP.get(str(chapter.get("building","")),"bg_street"))
	if pic!=null:ui.draw_texture_rect(pic,Rect2(0,0,1280,800),false,Color(.62,.62,.62,1))
	ui.draw_rect(Rect2(0,0,1280,800),Color("#090d1ea8"))
	if deck in ["boss","elite"]:ui.draw_rect(Rect2(0,0,1280,800),Color(.42,.04,.04,.25))
	elif deck=="clinic":ui.draw_rect(Rect2(0,0,1280,800),Color(.04,.32,.30,.25))

func draw(ui):
	if not active or chapter.is_empty():return
	backdrop(ui)
	if phase=="offer":draw_offer(ui)
	elif phase=="brief":draw_brief(ui)
	else:draw_fight(ui)

func card_title()->String:
	if deck=="boss":return "Jefe: "+str(chapter.get("boss",{}).get("title",""))
	if deck=="elite":return "Revancha: "+str(chapter.get("boss",{}).get("title",""))
	if deck=="clinic":return "Tratamiento"
	return "Entrenamiento"

func draw_brief(ui):
	var c=cards[card]
	var r=Rect2(130,60,1020,640)
	ui.panel(r,str(chapter.get("name","")),card_title()+("  ·  "+str(chapter.get("name_en","")) if english else ""))
	for i in range(cards.size()):
		var p=Vector2(r.end.x-40-(cards.size()-1-i)*22,r.position.y+34)
		ui.draw_circle(p,7,GOLD if i==card else (Color("#7a8f80") if i<card else Color("#2e4a3d")))
	if c.get("counter",false)==true:
		cafe_counter.draw(ui);return
	var kind=str(c.get("kind",""))
	var y=r.position.y+110
	match kind:
		"scene":
			var who=person(str(c.get("who","")))
			face(ui,who,Rect2(170,y,210,210))
			ui.centered(str(who.name),Rect2(170,y+214,210,30),20,GOLD)
			if c.get("call",false)==true:ui.centered("Videollamada",Rect2(170,y+244,210,26),16,MUTE)
			if c.has("title") and not str(c.title).is_empty():ui.heading(str(c.title),Vector2(410,y),28,GOLD);y+=50
			var h=ui.paragraph(str(c.get("es","")),Vector2(410,y+6),690,34,LIGHT,5)
			if english:ui.paragraph(str(c.get("en","")),Vector2(410,y+h+26),690,22,MUTE,4)
		"rule":
			ui.heading(str(c.get("title","")),Vector2(180,y),31,GOLD)
			# The chapter's teaching point (src/grammar_card.gd): the drawn card, the note under it.
			if GrammarCard.anchored(chapter,c):
				GrammarCard.draw(ui,GrammarCard.for_chapter(chapter),Rect2(Vector2(170,y+46),GrammarCard.SIZE))
				ui.paragraph(str(c.get("en","")),Vector2(180,y+46+GrammarCard.SIZE.y+12),920,18,MUTE,4)
			else:
				var h2=ui.paragraph(str(c.get("en","")),Vector2(180,y+60),920,24,LIGHT,9)
				if not str(c.get("es_note","")).is_empty():ui.paragraph(str(c.es_note),Vector2(180,y+80+h2),920,21,MUTE,3)
		"example":
			var n=0
			for k in range(card+1):
				if str(cards[k].get("kind",""))=="example":n+=1
			ui.txt("Ejemplo %d"%n,Vector2(180,y),22,GOLD)
			if not revealed:
				ui.centered("Escucha · Listen",Rect2(180,y+120,920,60),40,LIGHT)
				ui.centered("LB · Repeat     A · See the line",Rect2(180,y+190,920,34),20,MUTE)
			else:
				var h3=ui.paragraph(str(c.get("es","")),Vector2(180,y+60),920,38,LIGHT,3)
				ui.paragraph(str(c.get("en","")),Vector2(180,y+80+h3),920,23,MUTE,2)
				ui.box(Rect2(170,y+170+h3,940,90),PANEL,Color("#597465"),12)
				ui.paragraph(str(c.get("why","")),Vector2(192,y+186+h3),900,21,LIGHT,3)
				ui.centered("Dilo tú · Try saying it aloud",Rect2(180,y+274+h3,920,34),20,GREEN)
		"trap":
			ui.heading("Ojo con esto",Vector2(180,y),31,GOLD)
			var h4=ui.paragraph(str(c.get("en","")),Vector2(180,y+60),920,25,LIGHT,4)
			ui.box(Rect2(170,y+90+h4,940,150),PANEL,GOLD,12)
			ui.txt("Truco para recordarlo",Vector2(192,y+104+h4),19,GOLD)
			ui.paragraph(str(c.get("hook","")),Vector2(192,y+134+h4),900,22,LIGHT,4)
	var next_label="Ver la frase" if not revealed else ("A pelear" if card==cards.size()-1 else "Siguiente")
	ui.footer([["A",next_label,"hz_a"],["B","Volver" if card==0 else "Atrás","hz_b"],["LB","Escuchar","hz_lb"],["LT","Inglés","hz_prev"],["RB","Saltar a la pelea","hz_rb"]])

# Portrait from the cast sheets, or a phone-card initial for relatives with no portrait.
func face(ui,who:Dictionary,r:Rect2):
	var ref=str(who.get("portrait",""))
	if not ref.is_empty() and game!=null and game.content!=null:
		var bits=ref.split(":")
		var tex=game.content.sprite(bits[0],bits[1]) if bits.size()==2 else null
		if tex!=null:
			ui.image(tex,r);return
	var badge=Rect2(r.position+r.size*0.1,r.size*0.8)
	ui.box(badge,Color("#151d36ed"),GOLD,12)
	var c=badge.get_center();var rad=minf(badge.size.x,badge.size.y)*.2
	ui.draw_colored_polygon(PackedVector2Array([c+Vector2(0,-rad),c+Vector2(rad*.28,-rad*.28),c+Vector2(rad,0),c+Vector2(rad*.28,rad*.28),c+Vector2(0,rad),c+Vector2(-rad*.28,rad*.28),c+Vector2(-rad,0),c+Vector2(-rad*.28,-rad*.28)]),GOLD)
	ui.draw_circle(c,rad*.26,Color("#0f172a"))

# Training foe is the room's guardian; the boss is named after the person who sets the check.
func foe_name()->String:
	if deck=="train":return "Guardián del entrenamiento"
	if deck=="clinic":return "Dra. Valencia"
	return str(person(str(chapter.get("boss",{}).get("who",""))).name)
func foe_tag()->String:
	return {"train":"Entrenamiento","boss":"Jefe","elite":"Revancha","clinic":"Clínica"}.get(deck,"")

# The boss uses the next guardian sprite, larger and tinted, so it reads as a step up.
func guardian_art()->String:
	var n=int(chapter_id.substr(1)) if chapter_id.length()>1 else 1
	var k=(maxi(1,n)-1)+(0 if deck=="train" else 1)
	return "g%d"%((k%3)+1)

func choice_keys()->String:
	return " ".join(KEYS.slice(0,order.size()))

# The chapter's memory hook is shown only when it is about this line: it must name a word
# that appears in the right line or in the pick.
const HOOK_SKIP=["the","and","for","you","are","not","but","with","this","that","also","they","them","when","what","your","from","goes","often","listen","whispered","crowd","sofa"]
func words_of(text:String,keep_case:=false)->Array:
	var out=[]
	for w in (text if keep_case else text.to_lower()).replace("¿"," ").replace("¡"," ").replace("?"," ").replace("!"," ").replace(","," ").replace("."," ").replace(":"," ").replace(";"," ").replace("«"," ").replace("»"," ").replace("\""," ").split(" ",false):
		out.append(w)
	return out
func hook_fits(it:Dictionary,ch:Dictionary)->bool:
	var hook=str(it.get("hook",""))
	if hook.is_empty():return false
	var lines=words_of(str(it.choices[correct_index(it)].get("es",""))+" "+str(ch.get("es","")))
	# Names (Emily, Rina...) and English filler never count: only the Spanish words it teaches.
	for raw in words_of(hook,true):
		var w=raw.to_lower()
		if raw.left(1)!=raw.left(1).to_lower():continue
		if w.length()>=3 and not w in HOOK_SKIP and w in lines:return true
	return false

func draw_fight(ui):
	var calm=reduced()
	ui.draw_rect(Rect2(0,0,1280,800),Color("#090d1e80"))
	# Crest
	ui.box(Rect2(420,18,440,70),DARK,GOLD,14)
	ui.centered(str(chapter.get("name","")),Rect2(430,22,420,36),22,GOLD)
	ui.centered(card_title(),Rect2(430,54,420,28),17,MUTE)
	# Camera jolt on a hit: the fighters move, the reading text never does.
	var jo=Vector2(sin(jolt*120.0)*4.0,cos(jolt*95.0)*3.0)*(jolt/.12) if jolt>0 and not calm else Vector2.ZERO
	ui.draw_set_transform(jo)
	# Hero and PV: lunge +24 px and scale up to 1.06 over 260 ms (a Counter: +44 px, 1.1).
	var heavy=lunge_len>.3
	var t=sin(PI*lunge/lunge_len) if lunge>0 and not calm else 0.0
	var hs=1.0+(.1 if heavy else .06)*t
	ui.image(game.content.character("hero",0,0,str(game.profile.d.get("fit","hoodie"))),Rect2(80+(44.0 if heavy else 24.0)*t+120.0*(1.0-hs),550.0-280.0*hs,240.0*hs,280.0*hs))
	# Foe
	var shake=(sin(flash*90.0)*6.0) if flash>0 and not calm else 0.0
	var boss=deck!="train"
	var tint=Color(1,.78,.78) if flash>0 else (Color(1,.86,.82) if boss else Color.WHITE)
	var pic=boss_portrait() if is_boss() else null
	if pic!=null:draw_boss_slot(ui,pic,shake)
	elif is_boss() and boss_art_ref().is_empty() and not str(chapter.get("boss",{}).get("who","")).is_empty():
		# A speaker with no portrait gets their own name card in the slot, not a stand-in guardian.
		draw_name_slot(ui,person(str(chapter.boss.who)),shake)
	else:
		var foe_r=Rect2(935+shake,250,270,290) if boss else Rect2(960+shake,280,230,250)
		ui.image(ui.scene_image(guardian_art()),foe_r,tint)
	for s in sparks:ui.draw_circle(s.p,3.0+4.0*clampf(s.life/.6,0,1),Color(GOLD,clampf(s.life/.35,0,1)))
	ui.draw_set_transform(Vector2.ZERO)
	ui.txt("Tú",Vector2(70,108),22,LIGHT)
	ui.meter(Rect2(70,140,260,12),pv,pv_max,GREEN if pv*3>pv_max else RED)
	ui.txt("%d / %d PV"%[pv,pv_max],Vector2(70,160),18,LIGHT)
	if has_layer():draw_shield(ui)
	if safe_rehearsal and phase in ["ask","wrong"]:
		ui.paragraph("Práctica segura · Safe attempt",Vector2(70,248),265,15,GREEN,1)
	# Foe name fits its column: shrink before it would be clipped.
	var fname=foe_name();var fs=21
	while fs>15 and ui.font.get_string_size(fname,HORIZONTAL_ALIGNMENT_LEFT,-1,fs).x>260:fs-=1
	ui.txt(foe_tag(),Vector2(950,84),15,RED if boss else MUTE)
	ui.paragraph(fname,Vector2(950,104),260,fs,GOLD,1)
	ui.meter(Rect2(950,140,260,12),respect,respect_max,RED)
	ui.txt("Respeto %d"%int(ceil(respect)),Vector2(950,160),18,LIGHT)
	if phase=="end" and finale_t<FINALE_TIME:
		draw_finale(ui);return
	if phase in ["ko","end"]:
		ui.draw_rect(Rect2(0,0,1280,800),Color("#090d1ec8"))
		if phase=="ko":draw_ko(ui)
		else:draw_end(ui)
		return
	var it=item()
	if it.is_empty():return
	# Prompt card
	if combo>1:ui.centered(("Golpes seguidos ×%d" if has_layer() else "Combo ×%d")%combo,Rect2(490,90,300,24),17,GREEN)
	if has_layer():draw_intent_box(ui)
	var card_r=Rect2(350,116,580,282)
	ui.box(card_r,DARK,GOLD,14)
	var who=person(str(it.get("who","")))
	face(ui,who,Rect2(366,128,92,92))
	ui.txt(str(who.name),Vector2(474,134),22,GOLD)
	var tag=str(MODE_LABEL.get(str(it.get("mode","")),"Responde"))
	if it.get("call",false)==true:tag+="  ·  Videollamada"
	if not str(it.get("to","")).is_empty():tag+="  ·  Le hablas a "+str(person(str(it.to)).name)
	ui.paragraph(tag,Vector2(474,166),440,17,MUTE,2)
	var h=0.0
	if line_hidden():
		# Listen-first: a clear Spanish cue with its English sub-line where the text will be.
		draw_intent_icon(ui,"listen",Vector2(392,250),18.0,GOLD)
		h=ui.paragraph(LISTEN_FIRST_ES,Vector2(422,232),488,fit_size(ui,LISTEN_FIRST_ES,24,488,16),GOLD,1)
		ui.paragraph(LISTEN_FIRST_EN,Vector2(422,236+h),488,fit_size(ui,LISTEN_FIRST_EN,15,488,12),MUTE,1)
		h+=26
	else:
		var phrase=str(it.get("es",""))
		var bilingual=english and not listen_first
		h=ui.paragraph(phrase,Vector2(370,230),540,fit_lines(ui,phrase,540,28,2) if bilingual else 28,LIGHT,2 if bilingual else 3)
	var ask=str(it.get("ask",""))
	ui.txt(ask,Vector2(370,240+h),fit_size(ui,ask,21,540,15),GOLD)
	if english and not listen_first:
		var meaning=str(it.get("en",""))+"  ("+str(it.get("ask_en",""))+")"
		ui.paragraph(meaning,Vector2(370,272+h),540,fit_lines(ui,meaning,540,18,2),MUTE,2)
	if not message.is_empty():ui.centered(message,Rect2(350,364,580,30),17,GOLD)
	# Feedback strip
	if phase in ["right","wrong"]:draw_feedback(ui,it)
	elif phase=="ask" and has_layer():draw_counter(ui)
	# Before the cards, the player can try an original spoken reply. No timer,
	# microphone or score for this. All normal reply and feedback cards follow.
	if phase=="ask" and reply_pending:
		ui.box(Rect2(55,584,1167,150),PANEL,GREEN,12)
		ui.centered("Tu turno · Your turn",Rect2(75,596,1127,38),28,GREEN)
		ui.centered("Say a reply in Spanish in your own words, or reveal the options.",Rect2(75,637,1127,36),21,LIGHT)
		ui.centered("Speaking is private and ungraded.",Rect2(75,678,1127,32),18,MUTE)
		ui.footer([["A","Ver respuestas · Show replies","hz_a"],["LB","Escuchar","hz_lb"],["LT","Inglés","hz_prev"],["≡","Salir","hz_menu"]])
		return
	# Choice cards
	var good=correct_index(it)
	for slot in range(order.size()):
		var ci=int(order[slot])
		var ch=it.choices[ci]
		var r=Rect2(55+slot*296,598,279,136)
		var fill=PANEL;var edge=GOLD
		if phase=="wrong" and ci==picked:
			fill=Color("#3b1f2a");edge=RED
			if not calm:r.position.x+=sin(nudge*40.0)*4.0*(nudge/.35)
		elif phase in ["right","wrong"] and ci==good:
			fill=Color("#1e293b");edge=GREEN
		elif phase!="ask":edge=Color("#566176")
		ui.box(r,fill,edge,12)
		ui.draw_rect(Rect2(r.position+Vector2(1,9),Vector2(3,r.size.y-18)),Color(GOLD,.45) if phase=="ask" else GOLD)
		ui.keycap(KEYS[slot],"",r.position+Vector2(14,12),SLOTS[slot] if phase=="ask" else "",14,0)
		if english and not listen_first:
			var es=str(ch.get("es",""));var en=str(ch.get("en",""))
			ui.paragraph(es,r.position+Vector2(16,44),247,fit_lines(ui,es,247,18,2),LIGHT,2)
			ui.paragraph(en,r.position+Vector2(16,94),247,fit_lines(ui,en,247,15,2),MUTE,2)
		else:ui.paragraph(str(ch.get("es","")),r.position+Vector2(16,50),247,19,LIGHT,3)
	if banner_t>0:draw_banner(ui)
	if phase=="ask":
		var items_f=[[choice_keys(),"Responder"],["LB","Escuchar y ver" if line_hidden() else "Escuchar","hz_lb"]]
		if deck!="elite" and not listen_first:items_f.append(["LT","Inglés","hz_prev"])
		items_f.append(["≡","Salir","hz_menu"])
		ui.footer(items_f)
	elif phase=="right":
		ui.footer([["A","¡Golpe!" if not strike_done else "Seguir","hz_a"],["LB","Escuchar","hz_lb"]])
	else:
		ui.footer([["A","Seguir","hz_a"],["LB","Escuchar otra vez","hz_lb"]])

# Boss fight drawing ------------------------------------------------------------
# Shield pips under your PV: one per Counter; full, it blocks the PV of the next miss.
func draw_shield(ui):
	var full=shield>=SHIELD_AT
	ui.txt("Escudo",Vector2(70,190),16,GOLD if full else MUTE)
	for i in range(SHIELD_AT):
		var c=Vector2(146+i*24,201)
		ui.draw_circle(c,8,Color("#0b1220"))
		ui.draw_arc(c,8,0,TAU,20,GOLD,2.0,true)
		if i<shield:ui.draw_circle(c,5,GOLD)
	ui.txt("Listo: para el próximo golpe" if full else "3 contras paran un golpe",Vector2(70,214),14,GOLD if full else LIGHT)
	ui.txt("Ready: blocks the next hit" if full else "3 counters block one hit",Vector2(70,234),13,MUTE)
# The person who talks fills the big slot on their own (no guardian peeking out behind).
const SLOT=Rect2(1000,268,240,262)
func draw_boss_slot(ui,pic,shake:float):
	var r=Rect2(SLOT.position+Vector2(shake,0),SLOT.size)
	ui.box(r,DARK,RED if serious else GOLD,14)
	var tint=Color(1,.82,.82) if flash>0 else Color.WHITE
	ui.image(pic,r.grow(-10),tint)
	if boss_on_call():
		# Florida family only ever appears on a video call.
		var strip=Rect2(r.position.x+10,r.end.y-40,r.size.x-20,30)
		ui.box(strip,Color("#0b1220e0"),Color("#3a4558"),8)
		ui.draw_circle(strip.position+Vector2(16,15),5,RED)
		ui.txt("Videollamada",strip.position+Vector2(30,5),16,LIGHT)

# The slot for a speaker with no portrait: their colour disc and initial, then their name
# (the same card the family dinner uses), framed like the portrait slot.
func draw_name_slot(ui,who:Dictionary,shake:float):
	var r=Rect2(SLOT.position+Vector2(shake,0),SLOT.size)
	ui.box(r,DARK,RED if serious else GOLD,14)
	var c=r.position+Vector2(r.size.x*.5,r.size.y*.42);var rad=r.size.x*.32
	ui.draw_circle(c,rad+5,Color(GOLD,1.0 if flash<=0 else .7))
	ui.draw_circle(c,rad,Color(str(who.get("color","#4f7a66"))))
	var nm=str(who.get("name",""))
	ui.centered(nm.split(" ")[-1].left(1) if not nm.is_empty() else "?",Rect2(c-Vector2(rad,rad),Vector2(rad*2,rad*2)),int(rad),LIGHT)
	ui.centered(nm,Rect2(r.position.x,r.end.y-48,r.size.x,32),fit_size(ui,nm,22,r.size.x-20,14),GOLD)

# Intent: what the boss is about to do (now on the ask, next on the feedback strip).
func draw_intent_box(ui):
	var it_now=intent if phase=="ask" else next_intent()
	if it_now.is_empty() or phase in ["ko","end"]:return
	var r=Rect2(940,184,316,76)
	var hot=it_now.get("serious",false)==true
	ui.box(r,DEEP,RED if hot else GOLD,12)
	draw_intent_icon(ui,str(it_now.get("icon","talk")),r.position+Vector2(34,38),24.0,RED if hot else GOLD)
	var head="Ahora" if phase=="ask" else "Luego"
	if hot:head+="  ·  En serio"
	if it_now.get("fast",false)==true:head+="  ·  Larga"
	ui.txt(head,r.position+Vector2(70,6),13,RED if hot else MUTE)
	var es=str(it_now.get("es",""))
	# One Spanish line, shrunk to fit, so the English sub-line always has room under it.
	var size=fit_size(ui,es,16,238,12)
	ui.paragraph(es,r.position+Vector2(70,24),238,size,LIGHT,1)
	ui.paragraph(str(it_now.get("en","")),r.position+Vector2(70,48),238,fit_size(ui,str(it_now.get("en","")),12,238,10),MUTE,1)

# Plain-shape icons, one per intent kind (no new art).
func draw_intent_icon(ui,icon:String,c:Vector2,rad:float,col:Color):
	ui.draw_circle(c,rad,Color("#0b1220"))
	ui.draw_arc(c,rad,0,TAU,32,col,2.0,true)
	match icon:
		"usted":ui.centered("Ud.",Rect2(c-Vector2(rad,rad),Vector2(rad*2,rad*2)),17,col)
		"tu":ui.centered("Tú",Rect2(c-Vector2(rad,rad),Vector2(rad*2,rad*2)),18,col)
		"ask":ui.centered("¿?",Rect2(c-Vector2(rad,rad),Vector2(rad*2,rad*2)),20,col)
		"order":ui.centered("¡!",Rect2(c-Vector2(rad,rad),Vector2(rad*2,rad*2)),20,col)
		"past","story","mix":
			# A clock turning back; the background past gets a second ring, the mix both.
			ui.draw_arc(c,rad*.62,0,TAU,24,col,2.0,true)
			ui.draw_line(c,c+Vector2(0,-rad*.45),col,2.0,true)
			ui.draw_line(c,c+Vector2(-rad*.38,0),col,2.0,true)
			if icon!="past":ui.draw_arc(c,rad*.82,PI*.6,PI*1.4,12,col,1.5,true)
			if icon=="mix":ui.draw_colored_polygon(PackedVector2Array([c+Vector2(rad*.3,-rad*.55),c+Vector2(rad*.62,-rad*.1),c+Vector2(rad*.36,-rad*.05)]),col)
		"fast":
			for k in range(2):
				var x=c.x-rad*.42+k*rad*.42
				ui.draw_polyline(PackedVector2Array([Vector2(x,c.y-rad*.42),Vector2(x+rad*.36,c.y),Vector2(x,c.y+rad*.42)]),col,2.5,true)
		"plan":
			ui.draw_line(c-Vector2(rad*.5,0),c+Vector2(rad*.4,0),col,2.5,true)
			ui.draw_colored_polygon(PackedVector2Array([c+Vector2(rad*.55,0),c+Vector2(rad*.2,-rad*.3),c+Vector2(rad*.2,rad*.3)]),col)
		"listen":
			for k in range(3):ui.draw_arc(c-Vector2(rad*.3,0),rad*(.22+.2*k),-PI*.35,PI*.35,10,col,2.0,true)
		_:
			ui.draw_circle(c-Vector2(rad*.32,0),2.5,col);ui.draw_circle(c,2.5,col);ui.draw_circle(c+Vector2(rad*.32,0),2.5,col)

# The «¡Contra!» prompt while the window is open; afterwards a calm "no rush" line.
func draw_counter(ui):
	var r=Rect2(350,412,580,112)
	if counter_open():
		# The bar stays full while the recorded line plays; the window starts after it.
		var k=1.0-clampf(counter_t/maxf(.01,counter_win),0,1)
		var pulse=1.0 if reduced() else .75+.25*sin(counter_t*9.0)
		ui.box(r,DEEP,Color(GOLD,pulse),12)
		ui.heading("¡Contra!",r.position+Vector2(20,12),36,GOLD)
		if line_hidden():
			# A heard Counter: answer from the ear, before LB shows the line.
			ui.paragraph("De oído: responde antes de LB y pega más fuerte.",r.position+Vector2(200,16),360,18,LIGHT,2)
			ui.paragraph("Heard counter: answer before LB. Reading is fine too.",r.position+Vector2(200,62),360,14,MUTE,2)
		else:
			ui.paragraph("Responde ya y el golpe pega más fuerte.",r.position+Vector2(200,16),360,18,LIGHT,2)
			ui.paragraph("Counter: answer now for a heavier hit. Waiting is fine too.",r.position+Vector2(200,62),360,14,MUTE,2)
		var bar=Rect2(r.position.x+20,r.end.y-22,160,10)
		ui.box(bar,Color("#0b1220"),Color("#3a4558"),4)
		ui.draw_rect(Rect2(bar.position+Vector2(2,2),Vector2((bar.size.x-4)*k,bar.size.y-4)),GOLD)
	else:
		ui.box(r,Color(DEEP,.7),Color("#3a4558"),12)
		var helped=english_seen or missed.has(str(item().get("id","")))
		var es="Con ayuda no hay contra, pero el golpe cuenta igual." if helped else "Sin prisa: responde cuando quieras. El golpe cuenta igual."
		var en="With help there is no counter; the hit still lands." if helped else "No rush: answer whenever you like. It still lands."
		if peeked and not helped:
			es="Leíste la frase: sin contra de oído. El golpe cuenta igual."
			en="You read the line: no heard counter. The hit still lands."
		ui.paragraph(es,r.position+Vector2(20,24),540,18,LIGHT,2)
		ui.paragraph(en,r.position+Vector2(20,70),540,14,MUTE,1)

# A third of the lines in: the boss gets serious. The cue sits on the chapter crest, never over
# the line or the answers.
func draw_banner(ui):
	var a=clampf(banner_t/.4,0,1)
	var r=Rect2(420,18,440,70)
	ui.box(r,Color(.24,.03,.06,.96*a),Color(GOLD,a),14)
	ui.centered("¡Se puso serio!",Rect2(r.position.x,r.position.y+4,r.size.x,38),30,Color(GOLD,a))
	var sub="Serious: hard lines first, recorded lines heard first."
	ui.centered(sub,Rect2(r.position.x,r.position.y+44,r.size.x,22),fit_size(ui,sub,14,420,12),Color(LIGHT,a))

func ribbon_shape(ui,center:Vector2,s:float,a:float):
	var w=46.0*s;var h=64.0*s
	var p=center-Vector2(w*.5,h*.5)
	ui.draw_colored_polygon(PackedVector2Array([p,p+Vector2(w,0),p+Vector2(w,h),p+Vector2(w*.5,h*.78),p+Vector2(0,h)]),Color(GOLD,a))
	ui.draw_polyline(PackedVector2Array([p,p+Vector2(w,0),p+Vector2(w,h),p+Vector2(w*.5,h*.78),p+Vector2(0,h),p]),Color(Color("#b79455"),a),2.0,true)

# The win moment: the last blow hangs in slow motion, then the ribbon flies up to your PV.
const RIBBON_HOME=Vector2(140,120)
func draw_finale(ui):
	var k=clampf(finale_t/FINALE_TIME,0,1)
	ui.draw_rect(Rect2(0,0,1280,800),Color(0,0,0,.35*k))
	ui.centered("¡Golpe final!",Rect2(340,250,600,70),48,GOLD)
	ui.centered("Final blow",Rect2(340,318,600,30),18,MUTE)
	# The ribbon rises from under the speaker's slot, never over their face.
	var start=Vector2(SLOT.get_center().x,SLOT.end.y+44)
	var fly=clampf((k-.25)/.65,0,1)
	var e=1.0-pow(1.0-fly,3)
	var p=start.lerp(RIBBON_HOME,e)+Vector2(0,-120.0*sin(PI*e))
	for i in range(1,5):
		var back=clampf(e-i*.06,0,1)
		ribbon_shape(ui,start.lerp(RIBBON_HOME,back)+Vector2(0,-120.0*sin(PI*back)),lerpf(1.5,.5,back)*.7,.18*(5-i)*fly)
	ribbon_shape(ui,p,lerpf(1.6,.5,e),1.0)
	var rb=chapter.get("ribbon",{})
	if deck=="boss" and not str(rb.get("name","")).is_empty():
		ui.centered("Cinta «%s»"%str(rb.name),Rect2(340,360,600,34),22,LIGHT)
	if not spared.is_empty():
		var n=spared.size()
		ui.centered("¡Guardia rota! %d %s de sobra"%[n,"línea" if n==1 else "líneas"],Rect2(340,400,600,32),22,GREEN)
		ui.centered("Guard broken: %d %s spared, paid in full"%[n,"line" if n==1 else "lines"],Rect2(340,430,600,24),16,MUTE)
	ui.footer([["A","Seguir","hz_a"]])

func draw_feedback(ui,it:Dictionary):
	var r=Rect2(350,406,580,184)
	var good=it.choices[correct_index(it)]
	if phase=="right":
		ui.box(r,DEEP,GOLD if countered else GREEN,12)
		ui.txt("¡Contra!" if countered else "¡Eso es!",Vector2(r.position.x+18,r.position.y+10),22,GOLD if countered else GREEN)
		var hw=ui.paragraph(str(good.get("why","")),r.position+Vector2(130,13),430,18,LIGHT,3)
		if hook_fits(it,good):
			var hook_r="Truco: "+str(it.get("hook",""));var room_r=3 if hw<=24 else 2
			ui.paragraph(hook_r,r.position+Vector2(18,maxf(66,hw+22)),544,fit_lines(ui,hook_r,544,15,room_r),MUTE,room_r)
		var bar=Rect2(r.position.x+18,r.end.y-34,420,18)
		ui.box(bar,Color("#0b1220"),Color("#3a4558"),6)
		var zone=STRIKE_CENTER/STRIKE_WINDOW
		ui.draw_rect(Rect2(bar.position.x+bar.size.x*(zone-.3/STRIKE_WINDOW),bar.position.y+3,bar.size.x*.6/STRIKE_WINDOW,bar.size.y-6),Color("#456650"))
		ui.draw_rect(Rect2(bar.position.x+bar.size.x*(zone-.06/STRIKE_WINDOW),bar.position.y+2,bar.size.x*.12/STRIKE_WINDOW,bar.size.y-4),GOLD)
		var f=clampf(strike_t/STRIKE_WINDOW,0,1)
		ui.draw_rect(Rect2(bar.position.x+bar.size.x*f-2,bar.position.y-4,4,bar.size.y+8),LIGHT)
		var label={"crit":"¡Crítico! ×2","great":"¡Muy bien! ×1.5","hit":"Golpe ×1.1","glance":"Rozón ×0.8"}.get(strike_grade,"A: golpe extra" if not strike_done else "Golpe")
		ui.txt(label,Vector2(bar.end.x+14,bar.position.y-4),17,GOLD)
	else:
		ui.box(r,DEEP,RED,12)
		var ch=it.choices[picked] if picked>=0 else good
		ui.txt("Casi.",Vector2(r.position.x+18,r.position.y+10),21,RED)
		# The right line shrinks to one line when it can; if it still wraps, the English and the
		# why move down under it instead of drawing over it.
		var lc_text="Lo correcto: «%s»"%str(good.get("es",""))
		var lc_size=fit_size(ui,lc_text,18,480,15)
		var lc_h=ui.paragraph(lc_text,r.position+Vector2(84,12),480,lc_size,LIGHT,2)
		var en_y=maxf(40,14+lc_h)
		ui.paragraph(str(good.get("en","")),r.position+Vector2(84,en_y),480,15,MUTE,1)
		var why_y=maxf(66,en_y+24)
		var wh=ui.paragraph(str(ch.get("why","")),r.position+Vector2(18,why_y),544,17,LIGHT,2)
		if hook_fits(it,ch):
			var hook_w="Truco: "+str(it.get("hook",""));var room_w=3 if wh<=23 else 2
			ui.paragraph(hook_w,r.position+Vector2(18,why_y+8+wh),544,fit_lines(ui,hook_w,544,15,room_w),MUTE,room_w)

# The largest size from size down to low at which text fits on one line of width.
func fit_size(ui,text:String,size:int,width:float,low:int=12)->int:
	while size>low and ui.font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width:size-=1
	return size

# The largest size from size down to 12 at which text wraps into at most max_lines lines of width.
func fit_lines(ui,text:String,width:float,size:int,max_lines:int)->int:
	while size>12:
		var lines=1;var line=""
		for word in text.split(" ",false):
			var next=word if line.is_empty() else line+" "+word
			if ui.font.get_string_size(next,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width and not line.is_empty():
				lines+=1;line=word
			else:line=next
		if lines<=max_lines:break
		size-=1
	return size

func draw_ko(ui):
	var r=Rect2(330,220,620,320)
	ui.panel(r,"Te tumbaron","La pelea vuelve a empezar")
	ui.paragraph("Se acabaron tus PV. Empiezas otra vez con PV llenos. Lo que aprendiste y lo que ganaste se queda contigo.",r.position+Vector2(26,104),568,23,LIGHT,4)
	ui.button(Rect2(r.position.x+60,r.end.y-90,500,62),"Otra vez",true,-1,"hz_a")
	ui.footer([["A","Otra vez","hz_a"],["B","Volver","hz_b"]])

# Low PV before a boss or rematch: a friendly offer, never a gate.
func draw_offer(ui):
	ui.draw_rect(Rect2(0,0,1280,800),Color("#101813c8"))
	var r=Rect2(290,170,700,420)
	ui.panel(r,"Antes del jefe",str(chapter.get("boss",{}).get("title","")))
	var who=person(str(chapter.get("boss",{}).get("who",chapter.get("teacher",""))))
	face(ui,who,Rect2(r.position.x+28,r.position.y+100,120,120))
	ui.paragraph("Te quedan pocos PV (%d%%). ¿Te curo gratis o peleas así?"%roundi(offer_share*100),r.position+Vector2(170,104),500,25,LIGHT,3)
	ui.paragraph("Your PV is low. Take a free full heal, or fight as you are. Either way you keep everything you earned.",r.position+Vector2(170,200),500,18,MUTE,3)
	ui.button(Rect2(r.position.x+40,r.end.y-150,620,58),"A · Curarme gratis",true,-1,"hz_a")
	ui.button(Rect2(r.position.x+40,r.end.y-84,620,58),"X · Pelear así",false,-1,"hz_x")
	ui.footer([["A","Curarme gratis","hz_a"],["X","Pelear así","hz_x"],["B","Volver","hz_b"]])
func star_points(c:Vector2,outer:float,inner:float)->PackedVector2Array:
	var pts=PackedVector2Array()
	for i in range(10):
		var a=-PI/2+i*PI/5.0
		var rad=outer if i%2==0 else inner
		pts.append(c+Vector2(cos(a),sin(a))*rad)
	return pts

# Spanish line, then its English on its own line (never mixed in one sentence).
func ribbon_text()->String:
	var rb=chapter.get("ribbon",{})
	match deck:
		"boss":return "Cinta «%s» ganada."%str(rb.get("name",""))
		"elite":return "Revancha superada: la cinta «%s» brilla."%str(rb.get("name",""))
		"clinic":return "Tratamiento completo. Las respuestas de memoria, a su hora, curan."
	return "Entrenamiento completo. Sigue el jefe: %s."%str(chapter.get("boss",{}).get("title",""))
func ribbon_text_en()->String:
	var rb=chapter.get("ribbon",{})
	match deck:
		"boss":return str(rb.get("en",""))
		"elite":return "Rematch cleared: your ribbon shines."
		"clinic":return "Treatment done. Only right answers from memory, on their day, heal a line."
	return "Training done. The boss is next."

# Pesos and XP on the card are what was really paid; a replay says it pays nothing new.
func paid_line()->String:
	var clean=0
	for it in items:
		if first.get(str(it.id),false)==true:clean+=1
	# Spared lines were never asked, so they are not counted as tries.
	var head="Bien a la primera: %d de %d"%[clean,maxi(maxi(1,clean),items.size()-spared.size())]
	if not spared.is_empty():head+="  ·  Guardia rota"
	if not recorded:return head+"  ·  +%d pesos  ·  +%d XP"%[pesos,xp]
	if deck=="clinic":return head+"  ·  La Clínica no cobra"
	var cash=int(payout.get("cash",0));var gain=int(payout.get("xp",0))
	# A challenge coin earned by this fight is paid now too, so the card counts it.
	if coins_new is Array:cash+=coins_new.size()*int(preload("res://src/orders.gd").COIN_PAY)
	if cash<=0 and gain<=0 and deck=="elite":return head+"  ·  La revancha paga una sola vez"
	if cash<=0 and gain<=0:return head+"  ·  Repetición: sin pesos nuevos"
	return head+"  ·  +%d pesos  ·  +%d XP"%[cash,gain]

func unlocked_name()->String:
	var nid=str(payout.get("unlocked",""))
	if nid.is_empty():return ""
	var c=find_chapter(nid)
	var n=chapters().find(c)+1
	return "Se abre el capítulo %d: %s"%[n,str(c.get("name",""))] if not c.is_empty() else ""

func draw_stamp(ui,center:Vector2):
	var k=1.0 if reduced() else clampf(stamp/.35,0,1)
	var s=lerpf(1.8,1.0,k)*(1.0+(.06*sin(stamp*9.0)*(1.0-clampf(stamp,0,1)) if not reduced() else 0.0))
	var a=clampf(k*1.4,0,1)
	var w=46.0*s;var h=64.0*s
	var p=center-Vector2(w*.5,h*.5)
	ui.draw_colored_polygon(PackedVector2Array([p,p+Vector2(w,0),p+Vector2(w,h),p+Vector2(w*.5,h*.78),p+Vector2(0,h)]),Color(GOLD,a))
	ui.draw_polyline(PackedVector2Array([p,p+Vector2(w,0),p+Vector2(w,h),p+Vector2(w*.5,h*.78),p+Vector2(0,h),p]),Color(Color("#b79455"),a),2.0,true)

# This reports the first correct choice for each line, not a speech or recall score.
# A repeated right after a KO cannot replace the original assisted answer.
func choice_summary()->Dictionary:
	var helped=0
	for id in choice_help:
		if choice_help[id]:helped+=1
	return {"help":helped,"no_help":choice_help.size()-helped}

func draw_end(ui):
	var r=Rect2(230,100,820,600)
	ui.panel(r,"¡Lo lograste!" if deck!="train" else "¡Entrenamiento completo!",str(chapter.get("name","")))
	var s=stars()
	for i in range(3):
		var c=Vector2(r.get_center().x+(i-1)*90,r.position.y+150)
		ui.draw_colored_polygon(star_points(c,36,15),GOLD if i<s else Color("#2e4a3d"))
	# What the stars measure: rhythm (strikes on time, counters), never right or wrong.
	ui.txt("Estrellas: ritmo",Vector2(r.get_center().x+150,r.position.y+124),17,GOLD)
	ui.txt("Golpes a tiempo y contras",Vector2(r.get_center().x+150,r.position.y+146),14,LIGHT)
	ui.txt("Stars: strike timing",Vector2(r.get_center().x+150,r.position.y+166),13,MUTE)
	ui.centered(paid_line(),Rect2(r.position.x,r.position.y+200,r.size.x,30),20,LIGHT)
	var ribbon_won=deck=="boss" and recorded and payout.get("ribbon",false)==true
	var tx=r.position.x+(110 if ribbon_won else 40)
	if ribbon_won:draw_stamp(ui,Vector2(r.position.x+66,r.position.y+272))
	ui.paragraph(ribbon_text(),Vector2(tx,r.position.y+240),r.end.x-40-tx,fit_size(ui,ribbon_text(),22,r.end.x-40-tx,15),GOLD,1)
	ui.paragraph(ribbon_text_en(),Vector2(tx,r.position.y+270),r.end.x-40-tx,fit_size(ui,ribbon_text_en(),17,r.end.x-40-tx,12),MUTE,1)
	var open_line=unlocked_name() if ribbon_won else ""
	if not open_line.is_empty():ui.txt(open_line+"   ·   The next chapter is open",Vector2(tx,r.position.y+296),17,GREEN)
	var y=r.position.y+332
	var cap=4
	if not coins_new.is_empty():
		ui.txt("Moneda de reto: %s  ·  +%d pesos  ·  A coin for this chapter"%[str(chapter.get("name","")),20*coins_new.size()],Vector2(r.position.x+40,y),18,GREEN)
		y+=30;cap=3
	var choices=choice_summary()
	ui.txt("Respuestas correctas: %d con ayuda · %d sin ayuda"%[choices.help,choices.no_help],Vector2(r.position.x+40,y),19,GREEN)
	ui.txt("Correct choices: %d with help · %d without English or retries"%[choices.help,choices.no_help],Vector2(r.position.x+40,y+24),16,MUTE)
	y+=50;cap-=1
	if missed.is_empty():
		ui.txt("Ningún error. Repasa otro día; hablar no se califica.",Vector2(r.position.x+40,y),18,GOLD)
		ui.txt("No missed lines. Practice again later; speech is not assessed.",Vector2(r.position.x+40,y+24),15,MUTE)
		if chapter_id=="c01" and deck in ["train","boss"] and choices.help>0:
			ui.txt("Otro día: busca una i verde sobre los vecinos.",Vector2(r.position.x+40,y+55),17,GREEN)
			ui.txt("On later days, look for green i markers to reuse greetings.",Vector2(r.position.x+40,y+78),15,MUTE)
	else:
		ui.txt("Errores para repasar  ·  Missed lines",Vector2(r.position.x+40,y),18,GOLD)
		var shown=0
		for it in items:
			if shown>=cap or not missed.has(str(it.id)):continue
			var good=it.choices[correct_index(it)]
			var at=Vector2(r.position.x+40,y+32+shown*56)
			var es_line="«%s»  →  %s"%[str(it.get("es","")),str(good.get("es",""))]
			var en_line="“%s”  →  %s"%[str(it.get("en","")),str(good.get("en",""))]
			ui.paragraph(es_line,at,740,fit_size(ui,es_line,17,740,12),LIGHT,1)
			ui.paragraph(en_line,at+Vector2(0,23),740,fit_size(ui,en_line,14,740,12),MUTE,1)
			shown+=1
	ui.footer([["A","Continuar","hz_a"],["B","Volver","hz_b"]])
