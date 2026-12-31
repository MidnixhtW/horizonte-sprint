extends RefCounted

# A field demonstration, two changes of context in a duel, then a spoken retelling.
# @ is the safe place. % is a plausible decoy. Keep both orders possible.
const LESSONS=[
	["Busca @.","Busca = look for. Find the object marked in green.",
	"¡Busca @!","¡Corre hacia @!","Corre hacia = run toward.","Busqué @.","I looked for"],
	["Está junto a @.","Está = it is. Junto a = next to. Track the shadow.",
	"El refugio está junto a @.","Junto a @ está el refugio.","El refugio = the shelter. Junto a points to it.","Estaba junto a @.","It was next to"],
	["No está en %. Está en @.","No está = it isn’t there. Está = it is. Follow the positive clue.",
	"Está en @, no en %.","No está en %, sino en @.","No … sino … rules one place out and gives the right one.","Lo encontré junto a @.","I found it by"],
	["Evita %. Busca @.","Evita = avoid. Busca = look for. Follow the second order here.",
	"¡Corre hacia @! ¡Evita %!","¡Evita %! ¡Ve hacia @!","Ve hacia = go toward. Evita marks danger.","Evité %. Busqué @.","I avoided {bad} and looked for"],
	["Antes se escondía detrás de %. Hoy se escondió detrás de @.","Se escondía = used to hide. Se escondió = hid once. Detrás de = behind. Track today’s hiding spot.",
	"Hoy se escondió detrás de @. Antes se escondía detrás de %.","Se escondía detrás de %, pero esta vez se escondió detrás de @.","Esta vez = this time. Follow the single event ending in ó.","Antes se escondía detrás de %. Hoy se escondió detrás de @.","They used to hide behind {bad}. Today they hid behind"],
	["Ya han revisado %. Todavía falta @.","Ya han revisado = they’ve already checked. Falta = still left. Search what’s left.",
	"Falta @. Ya revisaron %.","Ya revisaron %, pero aún falta @.","Aún falta = still left. Revisaron = they checked.","Ya revisaron %. Falta @.","They checked {bad}. We still need to check"],
	["Quiero que busques @ y que evites %.","Quiero que = I want you to. Busques = look for. Evites = avoid.",
	"Te pido que evites % y busques @.","Busca @, mi llave. No quiero que te acerques a %.","Te pido que = I ask you to. No quiero que te acerques = stay away.","Me pidió que buscara @.","They asked me to look for"]
]
var g
var spots=[]
var pair=[]
var level=0
var target=0
var wrong=false
var clue=""
var reveal=false
var report=""
var model=""
var teacher=""
var solved=false
var reverse=false
var translated=false
var meaning=""

func explain(index,good,bad):
	var a="the "+item(good)[3];var b="the "+item(bad)[3]
	var translations=[
		["Look for @.","Look for @.","Run toward @!"],
		["It’s next to @.","The shelter is next to @.","Next to @ is the shelter."],
		["It’s not in %. It’s in @.","It’s in @, not in %.","It’s in @ instead of %."],
		["Avoid %. Look for @.","Run toward @! Avoid %!","Avoid %! Go toward @!"],
		["They used to hide behind %. Today they hid behind @.","Today they hid behind @. They used to hide behind %.","They used to hide behind %, but this time they hid behind @."],
		["They’ve already checked %. They still need to check @.","They still need to check @. They already checked %.","They already checked %, but @ is still left."],
		["I want you to look for @ and avoid %.","I’m asking you to avoid % and look for @.","Look for @, buddy. I don’t want you going near %."]
	]
	translated=false
	meaning=translations[level][index].replace("@",a).replace("%",b).replace("in the table","on the table").replace("in the chair","on the chair")


func _init(game):
	g=game

func available():
	return g.mode=="world" and g.room_id=="" and g.job.is_empty() and g.profile.d.expedition.is_empty() and not (g.storm.on_trail() and g.storm.at(4))

func item(i):
	return g.duel.gale.ITEMS[i]

func phrase(template,good,bad):
	return template.replace("@",item(good)[2]).replace("%",item(bad)[2]).replace(" a el árbol"," al árbol").replace(" de el árbol"," del árbol")

func delta(p):
	return g.view.iso(Vector2(p)-g.pos)

func start():
	# Only use ground reachable by ordinary walking, even from a narrow alley.
	spots.clear()
	var queue=[Vector2i(g.pos.round())]
	var seen={queue[0]:true}
	for tile in queue:
		var v=delta(tile)
		if v.length()>145 and absf(v.x)<362 and absf(v.y)<105:
			if spots.is_empty() or absf(delta(spots[0]).x-v.x)>176:
				spots.append(tile)
				if spots.size()==2:break
		for step in [Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP,Vector2i.DOWN]:
			var n=tile+step
			if not seen.has(n) and not g.blocked(n) and delta(n).length()<410:
				seen[n]=true;queue.append(n)
	if spots.size()<2:
		spots.clear();g.announce("Find open ground for the hunt.");return
	pair=[0,1,2,3];pair.shuffle()
	target=randi_range(0,1)
	wrong=false
	explain(0,pair[target],pair[1-target])
	clue=phrase(LESSONS[level][0],pair[target],pair[1-target])
	g.toast_timer=0;g.speak(clue)

func near():
	for i in range(spots.size()):
		if delta(spots[i]).length()<65:return i
	return -1

func input(a):
	if not available():return false
	if a=="hz_track":
		if spots.is_empty():
			level=0
			while level<LESSONS.size()-1 and level in g.profile.d.hunts:level+=1
			start()
		elif near()<0:spots.clear()
		elif near()!=target:
			wrong=true;g.sound("no");g.speak(clue)
		else:ambush()
		return true
	if spots.is_empty():return false
	if a=="hz_skill":
		level=(level+1)%LESSONS.size();start();return true
	if a=="hz_lb":translated=not translated;g.speak(clue);return true
	return false

func draw(u):
	if not available():return
	if spots.is_empty():
		var tag=Rect2(578,22,266,36)
		u.box(tag,Color("#182f24e8"),u.GOLD,10)
		u.centered("R3 / V   ·   Búsqueda opcional",tag,17,u.LIGHT)
		return
	for i in range(2):
		var obj=item(pair[i])
		var p=g.view.foot(Vector2(spots[i]))-g.view.world_cam.position+Vector2(640,400)
		var col=u.GREEN if target==i else u.GOLD
		u.draw_circle(p,65,u.DEEP)
		u.draw_arc(p,65,0,TAU,48,col,5 if i==near() else 2,true)
		u.image(g.content.sprite(obj[0],obj[1]),Rect2(p-Vector2(42,60),Vector2(84,74)))
		u.box(Rect2(p.x-94,p.y+14,188,36),u.DARK,col)
		u.centered(obj[2]+" / "+obj[3],Rect2(p.x-94,p.y+14,188,36),18,col)
	u.box(Rect2(150,111,980,124),u.DARK,u.GREEN)
	u.centered(clue,Rect2(163,118,954,33),23,u.LIGHT)
	var note=meaning if translated else LESSONS[level][1]
	if wrong and not translated:note="That’s the "+item(pair[1-target])[3]+". Look for the "+item(pair[target])[3]+". "+note
	u.centered(note,Rect2(163,153,954,34),20,u.GOLD)
	var act="Check here" if near()>=0 else "Hide trail"
	u.centered("Walk to "+item(pair[target])[2]+"   ·   R3/V  "+act+"    L3/F  Next skill    LB/Q  Translate",Rect2(163,190,954,34),19,u.GREEN)

func ambush():
	spots.clear();reveal=false;solved=false
	g.burst_left=0;g.duel.begin(true)
	restart()

func restart():
	var d=g.duel
	reverse=d.rng.randi_range(0,1)==1
	d.order[0]=level%3;d.reset()
	var c=g.combat
	c.hunt=true;c.story=false;c.storm_turn=false
	c.name="La Sombra";c.enemy=32;c.max_enemy=32;c.respect_goal=5
	d.gale.spent=true;d.gale.count=0;d.gale.previous=-1
	d.gale.order=[0,1,2,3];d.gale.order.shuffle()
	d.state="gale";d.boss=Vector2(640,470)
	d.gale.blow()

func tell(w):
	var good=w.order[w.destination]
	var bad=w.order[(w.destination+g.duel.rng.randi_range(1,3))%4]
	var row=LESSONS[level]
	var step=1-w.count if reverse else w.count
	explain(step+1,good,bad)
	w.hint=phrase(row[2+step],good,bad)
	teacher=row[4]
	w.guided=g.profile.d.english
	model=phrase(row[5],good,bad)
	report=row[6].replace("{bad}",item(bad)[3])+" "+item(good)[3]+"."
	g.speak(w.hint)

func shelter(w,ok):
	var d=g.duel
	if not ok:
		w.guided=true;translated=false
		teacher=LESSONS[level][4]+" Go to "+item(w.order[w.destination])[2]+"."
		g.sound("no");g.speak(w.hint);return
	g.sound("ok");w.count+=1
	if w.count<2:w.blow();return
	solved=true
	d.state="recover";d.timer=3.6;d.riposte=3.5;d.safe=true
	d.boss=d.hero.move_toward(Vector2(640,470),106)
	d.say("X  Counter   /   Y  Talk")

func win():
	if not solved or level in g.profile.d.hunts:return
	g.profile.d.hunts.append(level)
	g.profile.d.air.boost=true
	g.checkpoint()
